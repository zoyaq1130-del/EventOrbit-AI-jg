/* AUTOMATICALLY GENERATED CODE DO NOT MODIFY */
/*   To generate run: "serverpod generate"    */

// ignore_for_file: implementation_imports
// ignore_for_file: library_private_types_in_public_api
// ignore_for_file: non_constant_identifier_names
// ignore_for_file: public_member_api_docs
// ignore_for_file: type_literal_in_constant_pattern
// ignore_for_file: use_super_parameters
// ignore_for_file: invalid_use_of_internal_member

// ignore_for_file: no_leading_underscores_for_library_prefixes
import 'package:serverpod_client/serverpod_client.dart' as _isc;

/// A saved outing itinerary plan persisted in PostgreSQL.
abstract class SavedPlan
    implements _isc.SerializableModel, _isc.ProtocolSerialization {
  SavedPlan._({
    this.id,
    required this.planId,
    required this.clientId,
    required this.name,
    required this.city,
    required this.people,
    required this.startTime,
    required this.itemsJson,
    required this.total,
    required this.createdAt,
    required this.updatedAt,
  });

  factory SavedPlan({
    int? id,
    required String planId,
    required String clientId,
    required String name,
    required String city,
    required int people,
    required String startTime,
    required String itemsJson,
    required double total,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) = _SavedPlanImpl;

  factory SavedPlan.fromJson(Map<String, dynamic> jsonSerialization) {
    return SavedPlan(
      id: jsonSerialization['id'] as int?,
      planId: jsonSerialization['planId'] as String,
      clientId: jsonSerialization['clientId'] as String,
      name: jsonSerialization['name'] as String,
      city: jsonSerialization['city'] as String,
      people: jsonSerialization['people'] as int,
      startTime: jsonSerialization['startTime'] as String,
      itemsJson: jsonSerialization['itemsJson'] as String,
      total: (jsonSerialization['total'] as num).toDouble(),
      createdAt: _isc.DateTimeJsonExtension.fromJson(
        jsonSerialization['createdAt'],
      ),
      updatedAt: _isc.DateTimeJsonExtension.fromJson(
        jsonSerialization['updatedAt'],
      ),
    );
  }

  /// The database id, set if the object has been inserted into the
  /// database or if it has been fetched from the database. Otherwise,
  /// the id will be null.
  int? id;

  /// Client-generated plan identifier (matches frontend SavedPlan.id).
  String planId;

  /// Browser/client scope identifier (or user identifier when auth is added).
  String clientId;

  /// Plan display name.
  String name;

  /// City name for the outing.
  String city;

  /// Number of people in the outing.
  int people;

  /// Start time in HH:MM 24-hour format.
  String startTime;

  /// JSON-encoded array of ItineraryItem ({uid, activityId, duration}).
  String itemsJson;

  /// Total calculated group cost in INR.
  double total;

  /// Creation timestamp (UTC).
  DateTime createdAt;

  /// Last update timestamp (UTC).
  DateTime updatedAt;

  /// Returns a shallow copy of this [SavedPlan]
  /// with some or all fields replaced by the given arguments.
  @_isc.useResult
  SavedPlan copyWith({
    int? id,
    String? planId,
    String? clientId,
    String? name,
    String? city,
    int? people,
    String? startTime,
    String? itemsJson,
    double? total,
    DateTime? createdAt,
    DateTime? updatedAt,
  });
  @override
  Map<String, dynamic> toJson() {
    return {
      '__className__': 'SavedPlan',
      if (id != null) 'id': id,
      'planId': planId,
      'clientId': clientId,
      'name': name,
      'city': city,
      'people': people,
      'startTime': startTime,
      'itemsJson': itemsJson,
      'total': total,
      'createdAt': createdAt.toJson(),
      'updatedAt': updatedAt.toJson(),
    };
  }

  @override
  Map<String, dynamic> toJsonForProtocol() {
    return {
      '__className__': 'SavedPlan',
      if (id != null) 'id': id,
      'planId': planId,
      'clientId': clientId,
      'name': name,
      'city': city,
      'people': people,
      'startTime': startTime,
      'itemsJson': itemsJson,
      'total': total,
      'createdAt': createdAt.toJson(),
      'updatedAt': updatedAt.toJson(),
    };
  }

  @override
  String toString() {
    return _isc.SerializationManager.encode(this);
  }
}

class _Undefined {}

class _SavedPlanImpl extends SavedPlan {
  _SavedPlanImpl({
    int? id,
    required String planId,
    required String clientId,
    required String name,
    required String city,
    required int people,
    required String startTime,
    required String itemsJson,
    required double total,
    required DateTime createdAt,
    required DateTime updatedAt,
  }) : super._(
         id: id,
         planId: planId,
         clientId: clientId,
         name: name,
         city: city,
         people: people,
         startTime: startTime,
         itemsJson: itemsJson,
         total: total,
         createdAt: createdAt,
         updatedAt: updatedAt,
       );

  /// Returns a shallow copy of this [SavedPlan]
  /// with some or all fields replaced by the given arguments.
  @_isc.useResult
  @override
  SavedPlan copyWith({
    Object? id = _Undefined,
    String? planId,
    String? clientId,
    String? name,
    String? city,
    int? people,
    String? startTime,
    String? itemsJson,
    double? total,
    DateTime? createdAt,
    DateTime? updatedAt,
  }) {
    return SavedPlan(
      id: id is int? ? id : this.id,
      planId: planId ?? this.planId,
      clientId: clientId ?? this.clientId,
      name: name ?? this.name,
      city: city ?? this.city,
      people: people ?? this.people,
      startTime: startTime ?? this.startTime,
      itemsJson: itemsJson ?? this.itemsJson,
      total: total ?? this.total,
      createdAt: createdAt ?? this.createdAt,
      updatedAt: updatedAt ?? this.updatedAt,
    );
  }
}
