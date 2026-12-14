import 'dart:async';
import 'dart:typed_data';
import 'package:flutter_blue_plus/flutter_blue_plus.dart';
import 'ble_protocol.dart';

enum BleConnectionState { disconnected, scanning, connecting, connected, virtualDemo }

class DiscoveredNeoDevice {
  final String id;
  final String name;
  final int rssi;
  final BluetoothDevice? nativeDevice;

  const DiscoveredNeoDevice({
    required this.id,
    required this.name,
    required this.rssi,
    this.nativeDevice,
  });
}

class BlePacketEvent {
  final DateTime timestamp;
  final String summary;
  final bool acked;

  const BlePacketEvent({
    required this.timestamp,
    required this.summary,
    required this.acked,
  });
}

/// Transport-layer wrapper around flutter_blue_plus with auto-reconnect,
/// MTU negotiation, chunked writes, and Virtual Neo Demo Mode.
class BleManager {
  BleConnectionState _state = BleConnectionState.virtualDemo;
  bool autoReconnect = true;
  int negotiatedMtu = 185;
  BluetoothDevice? _device;
  BluetoothCharacteristic? _txChar;
  StreamSubscription<List<ScanResult>>? _scanSub;
  StreamSubscription<BluetoothConnectionState>? _connSub;

  final _stateCtrl = StreamController<BleConnectionState>.broadcast();
  final _devicesCtrl = StreamController<List<DiscoveredNeoDevice>>.broadcast();
  final _logCtrl = StreamController<BlePacketEvent>.broadcast();
  final List<DiscoveredNeoDevice> _found = [];

  BleConnectionState get state => _state;
  Stream<BleConnectionState> get stateStream => _stateCtrl.stream;
  Stream<List<DiscoveredNeoDevice>> get devicesStream => _devicesCtrl.stream;
  Stream<BlePacketEvent> get logStream => _logCtrl.stream;
  String get connectedName =>
      _state == BleConnectionState.virtualDemo ? 'Virtual Neo (Demo)' : (_device?.platformName ?? 'REKKO Neo');

  void _emitState(BleConnectionState next) {
    _state = next;
    if (!_stateCtrl.isClosed) _stateCtrl.add(next);
  }

  void _log(String summary, {bool acked = true}) {
    if (!_logCtrl.isClosed) {
      _logCtrl.add(BlePacketEvent(timestamp: DateTime.now(), summary: summary, acked: acked));
    }
  }

  void enableVirtualDemo() {
    _connSub?.cancel();
    _device = null;
    _txChar = null;
    _emitState(BleConnectionState.virtualDemo);
    _log('Virtual Neo Demo Mode active (120fps local sync)');
  }

  Future<void> startScan() async {
    _found.clear();
    _emitState(BleConnectionState.scanning);
    _log('Scanning for REKKO Neo / CokeBuddy...');
    try {
      await _scanSub?.cancel();
      _scanSub = FlutterBluePlus.scanResults.listen((results) {
        for (final r in results) {
          final name = r.device.platformName.isNotEmpty ? r.device.platformName : r.advertisementData.advName;
          final matches = name.isEmpty ||
              BleProtocol.targetDeviceNames.any((t) => name.toLowerCase().contains(t.toLowerCase()));
          if (matches && !_found.any((d) => d.id == r.device.remoteId.str)) {
            _found.add(DiscoveredNeoDevice(
              id: r.device.remoteId.str,
              name: name.isEmpty ? 'REKKO Neo (${r.device.remoteId.str.substring(0, 4)})' : name,
              rssi: r.rssi,
              nativeDevice: r.device,
            ));
            _devicesCtrl.add(List.unmodifiable(_found));
          }
        }
      });
      await FlutterBluePlus.startScan(timeout: const Duration(seconds: 6));
      if (_state == BleConnectionState.scanning) {
        _emitState(_found.isEmpty ? BleConnectionState.virtualDemo : BleConnectionState.disconnected);
      }
    } catch (e) {
      _log('BLE unavailable (${e.toString().split('\n').first}) -> Virtual Neo ready', acked: false);
      _emitState(BleConnectionState.virtualDemo);
    }
  }

  Future<void> connect(DiscoveredNeoDevice target) async {
    if (target.nativeDevice == null) {
      enableVirtualDemo();
      return;
    }
    _emitState(BleConnectionState.connecting);
    try {
      final dev = target.nativeDevice!;
      _device = dev;
      await dev.connect(timeout: const Duration(seconds: 10), autoConnect: false);
      try {
        negotiatedMtu = await dev.requestMtu(247);
      } catch (_) {
        negotiatedMtu = 185;
      }
      final services = await dev.discoverServices();
      for (final s in services) {
        if (s.uuid.toString().toLowerCase() == BleProtocol.serviceUuid) {
          for (final c in s.characteristics) {
            if (c.uuid.toString().toLowerCase() == BleProtocol.txCharUuid) {
              _txChar = c;
            }
          }
        }
      }
      _connSub?.cancel();
      _connSub = dev.connectionState.listen((s) {
        if (s == BluetoothConnectionState.disconnected) {
          _txChar = null;
          _emitState(BleConnectionState.disconnected);
          _log('Disconnected from ${target.name}', acked: false);
          if (autoReconnect) {
            Future.delayed(const Duration(seconds: 2), () {
              if (_state == BleConnectionState.disconnected) connect(target);
            });
          }
        }
      });
      _emitState(BleConnectionState.connected);
      _log('Connected to ${target.name} (MTU $negotiatedMtu)');
    } catch (e) {
      _log('Connect failed -> fallback Virtual Neo', acked: false);
      _emitState(BleConnectionState.virtualDemo);
    }
  }

  Future<void> disconnect() async {
    autoReconnect = false;
    await _connSub?.cancel();
    try {
      await _device?.disconnect();
    } catch (_) {}
    _txChar = null;
    _device = null;
    _emitState(BleConnectionState.disconnected);
    _log('Disconnected cleanly');
  }

  Future<bool> sendPacket(Uint8List packet, String label) async {
    if (_state == BleConnectionState.virtualDemo) {
      _log('[VIRTUAL ACK] $label (${packet.length}B)');
      return true;
    }
    if (_state != BleConnectionState.connected || _txChar == null) {
      _log('[QUEUED/OFFLINE] $label', acked: false);
      return false;
    }
    try {
      await _txChar!.write(packet, withoutResponse: false);
      _log('[BLE ACK] $label (${packet.length}B)');
      return true;
    } catch (e) {
      _log('[BLE ERR] $label', acked: false);
      return false;
    }
  }

  Future<void> sendChunked(
    int commandId,
    Uint8List data,
    String label, {
    void Function(double progress)? onProgress,
  }) async {
    final chunkSize = (negotiatedMtu - 12).clamp(20, 220);
    final packets = BleProtocol.chunkPayload(commandId, data, chunkSize: chunkSize);
    for (int i = 0; i < packets.length; i++) {
      await sendPacket(packets[i], '$label [${i + 1}/${packets.length}]');
      onProgress?.call((i + 1) / packets.length);
      await Future.delayed(const Duration(milliseconds: 12));
    }
  }

  void dispose() {
    _scanSub?.cancel();
    _connSub?.cancel();
    _stateCtrl.close();
    _devicesCtrl.close();
    _logCtrl.close();
  }
}
