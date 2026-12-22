import 'dart:convert';

import 'package:serverpod/serverpod.dart';

/// Health-check route served on Serverpod's webServer (port 8082 locally).
class ApiHealthRoute extends Route {
  ApiHealthRoute() : super(methods: {Method.get});

  @override
  Future<Result> handleCall(Session session, Request request) async {
    var dbStatus = 'connected';
    var healthy = true;

    try {
      await session.db.unsafeQuery('SELECT 1');
    } catch (e) {
      healthy = false;
      dbStatus = 'disconnected';
      session.log('Health check DB query failed: $e', level: LogLevel.warning);
    }

    final payload = jsonEncode({
      'status': healthy ? 'ok' : 'degraded',
      'service': 'eventorbitbackend',
      'database': dbStatus,
      'timestamp': DateTime.now().toUtc().toIso8601String(),
    });

    return healthy
        ? Response.ok(
            body: Body.fromString(payload, mimeType: MimeType.json),
          )
        : Response.internalServerError(
            body: Body.fromString(payload, mimeType: MimeType.json),
          );
  }
}
