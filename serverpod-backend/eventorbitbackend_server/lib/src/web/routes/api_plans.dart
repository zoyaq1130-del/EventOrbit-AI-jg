import 'dart:convert';

import 'package:eventorbitbackend_server/src/generated/protocol.dart';
import 'package:serverpod/serverpod.dart';

/// REST/JSON route for Saved Plans persisted in PostgreSQL.
/// Served on Serverpod's webServer (port 8082 locally).
class ApiPlansRoute extends Route {
  ApiPlansRoute()
      : super(methods: {Method.get, Method.post, Method.delete});

  @override
  Future<Result> handleCall(Session session, Request request) async {
    final clientId = _resolveClientId(request);

    if (request.method == Method.get) {
      return _handleGet(session, clientId);
    }
    if (request.method == Method.post) {
      return _handlePost(session, request, clientId);
    }
    if (request.method == Method.delete) {
      return _handleDelete(session, request, clientId);
    }

    return _jsonError(405, 'Method not allowed');
  }

  Future<Result> _handleGet(Session session, String clientId) async {
    final rows = await SavedPlan.db.find(
      session,
      where: (t) => t.clientId.equals(clientId),
      orderBy: (t) => t.createdAt.desc(),
    );

    return _jsonOk({
      'plans': rows.map(_toDto).toList(),
    });
  }

  Future<Result> _handlePost(
    Session session,
    Request request,
    String clientId,
  ) async {
    final bodyStr = await request.readAsString();
    if (bodyStr.trim().isEmpty) {
      return _jsonError(400, 'Empty request body');
    }

    dynamic decoded;
    try {
      decoded = jsonDecode(bodyStr);
    } catch (_) {
      return _jsonError(400, 'Invalid JSON body');
    }

    if (decoded is! Map<String, dynamic>) {
      return _jsonError(400, 'Expected a JSON object');
    }

    // Bulk sync mode: { "plans": [...] }
    if (decoded['plans'] is List) {
      final rawList = decoded['plans'] as List;
      final saved = <Map<String, dynamic>>[];
      for (final entry in rawList) {
        if (entry is Map<String, dynamic>) {
          final row = await _upsertPlan(session, clientId, entry);
          if (row != null) saved.add(_toDto(row));
        }
      }
      return _jsonOk({'plans': saved});
    }

    // Single plan upsert mode
    final row = await _upsertPlan(session, clientId, decoded);
    if (row == null) {
      return _jsonError(400, 'Invalid SavedPlan payload');
    }
    return _jsonOk({'plan': _toDto(row)});
  }

  Future<Result> _handleDelete(
    Session session,
    Request request,
    String clientId,
  ) async {
    var planId = request.url.queryParameters['id']?.trim() ?? '';

    if (planId.isEmpty) {
      final bodyStr = await request.readAsString();
      if (bodyStr.trim().isNotEmpty) {
        try {
          final decoded = jsonDecode(bodyStr);
          if (decoded is Map<String, dynamic> && decoded['id'] is String) {
            planId = (decoded['id'] as String).trim();
          }
        } catch (_) {
          // Ignore malformed delete body
        }
      }
    }

    if (planId.isEmpty) {
      return _jsonError(400, 'Missing plan id');
    }

    await SavedPlan.db.deleteWhere(
      session,
      where: (t) => t.clientId.equals(clientId) & t.planId.equals(planId),
    );

    return _jsonOk({'deleted': true, 'id': planId});
  }

  Future<SavedPlan?> _upsertPlan(
    Session session,
    String clientId,
    Map<String, dynamic> json,
  ) async {
    final planId = json['id'] is String ? (json['id'] as String).trim() : '';
    final name = json['name'] is String ? (json['name'] as String).trim() : '';
    final city = json['city'] is String ? (json['city'] as String).trim() : '';
    final startTime =
        json['startTime'] is String ? (json['startTime'] as String).trim() : '';
    final peopleRaw = json['people'];
    final totalRaw = json['total'];
    final itemsRaw = json['items'];

    if (planId.isEmpty ||
        name.isEmpty ||
        city.isEmpty ||
        startTime.isEmpty ||
        peopleRaw is! num ||
        totalRaw is! num ||
        itemsRaw is! List) {
      return null;
    }

    final createdAt = json['createdAt'] is String
        ? (DateTime.tryParse(json['createdAt'] as String)?.toUtc() ??
            DateTime.now().toUtc())
        : DateTime.now().toUtc();
    final now = DateTime.now().toUtc();

    final existing = await SavedPlan.db.findFirstRow(
      session,
      where: (t) => t.clientId.equals(clientId) & t.planId.equals(planId),
    );

    if (existing != null) {
      existing.name = name;
      existing.city = city;
      existing.people = peopleRaw.toInt();
      existing.startTime = startTime;
      existing.itemsJson = jsonEncode(itemsRaw);
      existing.total = totalRaw.toDouble();
      existing.updatedAt = now;
      return SavedPlan.db.updateRow(session, existing);
    }

    final row = SavedPlan(
      planId: planId,
      clientId: clientId,
      name: name,
      city: city,
      people: peopleRaw.toInt(),
      startTime: startTime,
      itemsJson: jsonEncode(itemsRaw),
      total: totalRaw.toDouble(),
      createdAt: createdAt,
      updatedAt: now,
    );
    return SavedPlan.db.insertRow(session, row);
  }

  Map<String, dynamic> _toDto(SavedPlan row) {
    List<dynamic> items = const [];
    try {
      final decoded = jsonDecode(row.itemsJson);
      if (decoded is List) items = decoded;
    } catch (_) {
      items = const [];
    }

    return {
      'id': row.planId,
      'name': row.name,
      'city': row.city,
      'people': row.people,
      'startTime': row.startTime,
      'items': items,
      'total': row.total,
      'createdAt': row.createdAt.toUtc().toIso8601String(),
    };
  }

  String _resolveClientId(Request request) {
    final header = request.headers['x-client-id']?.firstOrNull?.trim();
    final query = request.url.queryParameters['clientId']?.trim();
    final raw = (header != null && header.isNotEmpty)
        ? header
        : ((query != null && query.isNotEmpty) ? query : 'default');
    return raw.length > 64 ? raw.substring(0, 64) : raw;
  }

  Response _jsonOk(Map<String, dynamic> data) {
    return Response.ok(
      body: Body.fromString(jsonEncode(data), mimeType: MimeType.json),
    );
  }

  Response _jsonError(int status, String message) {
    final body = Body.fromString(
      jsonEncode({'error': message}),
      mimeType: MimeType.json,
    );
    return status == 400
        ? Response.badRequest(body: body)
        : Response(status, body: body);
  }
}
