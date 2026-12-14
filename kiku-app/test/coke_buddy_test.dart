import 'dart:typed_data';
import 'package:flutter_test/flutter_test.dart';
import 'package:cokebuddy_app/core/ble/ble_protocol.dart';
import 'package:cokebuddy_app/core/models/coke_models.dart';
import 'package:cokebuddy_app/features/oled/animation_presets.dart';

void main() {
  group('BleProtocol CRC8 & Packet Builder', () {
    test('buildPacket frames [0xAA, 0x55], cmdId, length, payload, and CRC8', () {
      final pkt = BleProtocol.buildPacket(BleProtocol.cmdSetBrightness, [85]);
      expect(pkt[0], 0xAA);
      expect(pkt[1], 0x55);
      expect(pkt[2], BleProtocol.cmdSetBrightness);
      expect(pkt[3], 0);
      expect(pkt[4], 1);
      expect(pkt[5], 85);
      final expectedCrc = BleProtocol.crc8([BleProtocol.cmdSetBrightness, 0, 1, 85]);
      expect(pkt[6], expectedCrc);
    });

    test('chunkPayload splits 2048-byte OLED frame into valid CRC8 chunks', () {
      final data = Uint8List.fromList(List<int>.generate(2048, (i) => i & 0xFF));
      final chunks = BleProtocol.chunkPayload(BleProtocol.cmdUploadFrameChunk, data, chunkSize: 180);
      expect(chunks.length, 12);
      for (int i = 0; i < chunks.length; i++) {
        final c = chunks[i];
        expect(c[0], 0xAA);
        expect(c[1], 0x55);
        expect(c[5], i);
        expect(c[6], 12);
        final body = c.sublist(2, c.length - 1);
        expect(c.last, BleProtocol.crc8(body));
      }
    });
  });

  group('FrameSerializer (128x64 2-color OLED)', () {
    test('packs 8192 pixels into 2048 bytes and round-trips losslessly', () {
      final pixels = List<int>.generate(FrameSerializer.pixelCount, (i) => i % 3);
      final packed = FrameSerializer.pack(pixels);
      expect(packed.length, 2048);
      final unpacked = FrameSerializer.unpack(packed);
      expect(unpacked, equals(pixels));
    });
  });

  group('BatteryEstimator (550mAh)', () {
    test('estimates days and hours remaining across Eco, Balanced, Reactive', () {
      expect(BatteryEstimator.estimateDaysRemaining(100, PowerProfile.eco), closeTo(7.0, 0.01));
      expect(BatteryEstimator.estimateDaysRemaining(100, PowerProfile.balanced), closeTo(5.0, 0.01));
      expect(BatteryEstimator.estimateDaysRemaining(50, PowerProfile.reactive), closeTo(1.5, 0.01));
      expect(BatteryEstimator.estimateHoursRemaining(100, PowerProfile.balanced), greaterThan(100));
    });
  });

  test('Built-in animation library contains 70+ presets', () {
    expect(kBuiltinAnimations.length, greaterThanOrEqualTo(70));
  });
}
