import 'dart:convert';
import 'dart:typed_data';

/// Binary BLE GATT protocol for CokeBuddy - Series 01 ("REKKO Neo").
/// Packet format: [0xAA, 0x55, cmdId, lenHi, lenLo, ...payload, crc8]
class BleProtocol {
  /// Configurable GATT Service & Characteristic UUID placeholders.
  static const String serviceUuid = '6e400001-b5a3-f393-e0a9-e50e24dcca9e';
  static const String txCharUuid = '6e400002-b5a3-f393-e0a9-e50e24dcca9e';
  static const String rxCharUuid = '6e400003-b5a3-f393-e0a9-e50e24dcca9e';
  static const List<String> targetDeviceNames = ['REKKO Neo', 'CokeBuddy', 'SmartKeychain'];

  static const int header0 = 0xAA;
  static const int header1 = 0x55;

  // Command IDs
  static const int cmdSetTheme = 0x01;
  static const int cmdPlayAnimation = 0x02;
  static const int cmdUploadFrameChunk = 0x03;
  static const int cmdSetBrightness = 0x04;
  static const int cmdSetMotionSensitivity = 0x05;
  static const int cmdSetPowerProfile = 0x06;
  static const int cmdRequestTelemetry = 0x07;
  static const int cmdSetSoundMap = 0x08;
  static const int cmdOtaChunk = 0x09;

  /// Computes CRC-8 (polynomial 0x07, init 0x00) over [bytes].
  static int crc8(List<int> bytes) {
    int crc = 0x00;
    for (final b in bytes) {
      crc ^= (b & 0xFF);
      for (int i = 0; i < 8; i++) {
        if ((crc & 0x80) != 0) {
          crc = ((crc << 1) ^ 0x07) & 0xFF;
        } else {
          crc = (crc << 1) & 0xFF;
        }
      }
    }
    return crc;
  }

  /// Builds a framed binary command packet with [0xAA, 0x55] header and trailing CRC8.
  static Uint8List buildPacket(int commandId, List<int> payload) {
    final len = payload.length;
    final body = <int>[
      commandId & 0xFF,
      (len >> 8) & 0xFF,
      len & 0xFF,
      ...payload,
    ];
    final checksum = crc8(body);
    return Uint8List.fromList([header0, header1, ...body, checksum]);
  }

  static Uint8List setTheme(int themeIndex, int accentRgb24) {
    return buildPacket(cmdSetTheme, [
      themeIndex & 0xFF,
      (accentRgb24 >> 16) & 0xFF,
      (accentRgb24 >> 8) & 0xFF,
      accentRgb24 & 0xFF,
    ]);
  }

  static Uint8List playAnimation(int animationIndex, {int fps = 30}) {
    return buildPacket(cmdPlayAnimation, [animationIndex & 0xFF, fps.clamp(1, 120)]);
  }

  static Uint8List setBrightness(int percent) {
    return buildPacket(cmdSetBrightness, [percent.clamp(0, 100)]);
  }

  static Uint8List setMotionSensitivity(int tap, int tilt, int shake) {
    return buildPacket(cmdSetMotionSensitivity, [
      tap.clamp(1, 100),
      tilt.clamp(1, 100),
      shake.clamp(1, 100),
    ]);
  }

  static Uint8List setPowerProfile(int profileId) {
    return buildPacket(cmdSetPowerProfile, [profileId & 0xFF]);
  }

  static Uint8List requestTelemetry() {
    return buildPacket(cmdRequestTelemetry, const []);
  }

  static Uint8List setSoundMap(String triggerName, String soundName) {
    final encoded = utf8.encode('$triggerName:$soundName');
    return buildPacket(cmdSetSoundMap, encoded);
  }

  /// Splits large binary payloads (e.g. 2048-byte OLED frames or OTA) into MTU-safe packets.
  static List<Uint8List> chunkPayload(int commandId, Uint8List data, {int chunkSize = 180}) {
    final packets = <Uint8List>[];
    final totalChunks = (data.length / chunkSize).ceil().clamp(1, 255);
    for (int idx = 0; idx < totalChunks; idx++) {
      final start = idx * chunkSize;
      final end = (start + chunkSize).clamp(0, data.length);
      final slice = data.sublist(start, end);
      packets.add(buildPacket(commandId, [idx & 0xFF, totalChunks & 0xFF, ...slice]));
    }
    return packets;
  }
}
