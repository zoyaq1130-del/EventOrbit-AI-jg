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
import 'dart:async' as _ida;
import 'package:serverpod/serverpod.dart' as _is;

/// A saved outing itinerary plan persisted in PostgreSQL.
abstract class SavedPlan
    implements _is.TableRow<int?>, _is.ProtocolSerialization {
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
      createdAt: _is.DateTimeJsonExtension.fromJson(
        jsonSerialization['createdAt'],
      ),
      updatedAt: _is.DateTimeJsonExtension.fromJson(
        jsonSerialization['updatedAt'],
      ),
    );
  }

  static final t = SavedPlanTable();

  static const db = SavedPlanRepository._();

  @override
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

  @override
  _is.Table<int?> get table => t;

  /// Returns a shallow copy of this [SavedPlan]
  /// with some or all fields replaced by the given arguments.
  @_is.useResult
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

  static SavedPlanInclude include() {
    return SavedPlanInclude._();
  }

  static SavedPlanIncludeList includeList({
    _is.WhereExpressionBuilder<SavedPlanTable>? where,
    int? limit,
    int? offset,
    _is.OrderByBuilder<SavedPlanTable>? orderBy,
    _is.OrderByListBuilder<SavedPlanTable>? orderByList,
    SavedPlanInclude? include,
  }) {
    return SavedPlanIncludeList._(
      where: where,
      limit: limit,
      offset: offset,
      orderBy: orderBy?.call(SavedPlan.t),
      orderByList: orderByList?.call(SavedPlan.t),
      include: include,
    );
  }

  @override
  String toString() {
    return _is.SerializationManager.encode(this);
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
  @_is.useResult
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

class SavedPlanUpdateTable extends _is.UpdateTable<SavedPlanTable> {
  SavedPlanUpdateTable(super.table);

  _is.ColumnValue<String, String> planId(String value) => _is.ColumnValue(
    table.planId,
    value,
  );

  _is.ColumnValue<String, String> clientId(String value) => _is.ColumnValue(
    table.clientId,
    value,
  );

  _is.ColumnValue<String, String> name(String value) => _is.ColumnValue(
    table.name,
    value,
  );

  _is.ColumnValue<String, String> city(String value) => _is.ColumnValue(
    table.city,
    value,
  );

  _is.ColumnValue<int, int> people(int value) => _is.ColumnValue(
    table.people,
    value,
  );

  _is.ColumnValue<String, String> startTime(String value) => _is.ColumnValue(
    table.startTime,
    value,
  );

  _is.ColumnValue<String, String> itemsJson(String value) => _is.ColumnValue(
    table.itemsJson,
    value,
  );

  _is.ColumnValue<double, double> total(double value) => _is.ColumnValue(
    table.total,
    value,
  );

  _is.ColumnValue<DateTime, DateTime> createdAt(DateTime value) =>
      _is.ColumnValue(
        table.createdAt,
        value,
      );

  _is.ColumnValue<DateTime, DateTime> updatedAt(DateTime value) =>
      _is.ColumnValue(
        table.updatedAt,
        value,
      );
}

class SavedPlanTable extends _is.Table<int?> {
  SavedPlanTable({super.tableRelation}) : super(tableName: 'saved_plan') {
    updateTable = SavedPlanUpdateTable(this);
    planId = _is.ColumnString(
      'planId',
      this,
    );
    clientId = _is.ColumnString(
      'clientId',
      this,
    );
    name = _is.ColumnString(
      'name',
      this,
    );
    city = _is.ColumnString(
      'city',
      this,
    );
    people = _is.ColumnInt(
      'people',
      this,
    );
    startTime = _is.ColumnString(
      'startTime',
      this,
    );
    itemsJson = _is.ColumnString(
      'itemsJson',
      this,
    );
    total = _is.ColumnDouble(
      'total',
      this,
    );
    createdAt = _is.ColumnDateTime(
      'createdAt',
      this,
    );
    updatedAt = _is.ColumnDateTime(
      'updatedAt',
      this,
    );
  }

  late final SavedPlanUpdateTable updateTable;

  /// Client-generated plan identifier (matches frontend SavedPlan.id).
  late final _is.ColumnString planId;

  /// Browser/client scope identifier (or user identifier when auth is added).
  late final _is.ColumnString clientId;

  /// Plan display name.
  late final _is.ColumnString name;

  /// City name for the outing.
  late final _is.ColumnString city;

  /// Number of people in the outing.
  late final _is.ColumnInt people;

  /// Start time in HH:MM 24-hour format.
  late final _is.ColumnString startTime;

  /// JSON-encoded array of ItineraryItem ({uid, activityId, duration}).
  late final _is.ColumnString itemsJson;

  /// Total calculated group cost in INR.
  late final _is.ColumnDouble total;

  /// Creation timestamp (UTC).
  late final _is.ColumnDateTime createdAt;

  /// Last update timestamp (UTC).
  late final _is.ColumnDateTime updatedAt;

  @override
  List<_is.Column> get columns => [
    id,
    planId,
    clientId,
    name,
    city,
    people,
    startTime,
    itemsJson,
    total,
    createdAt,
    updatedAt,
  ];
}

class SavedPlanInclude extends _is.IncludeObject {
  SavedPlanInclude._();

  @override
  Map<String, _is.Include?> get includes => {};

  @override
  _is.Table<int?> get table => SavedPlan.t;
}

class SavedPlanIncludeList extends _is.IncludeList {
  SavedPlanIncludeList._({
    _is.WhereExpressionBuilder<SavedPlanTable>? where,
    super.limit,
    super.offset,
    super.orderBy,
    super.orderByList,
    super.include,
  }) {
    super.where = where?.call(SavedPlan.t);
  }

  @override
  Map<String, _is.Include?> get includes => include?.includes ?? {};

  @override
  _is.Table<int?> get table => SavedPlan.t;
}

class SavedPlanRepository {
  const SavedPlanRepository._();

  /// Returns a list of [SavedPlan]s matching the given query parameters.
  ///
  /// Use [where] to specify which items to include in the return value.
  /// If none is specified, all items will be returned.
  ///
  /// To specify the order of the items use [orderBy] or [orderByList]
  /// when sorting by multiple columns.
  ///
  /// The maximum number of items can be set by [limit]. If no limit is set,
  /// all items matching the query will be returned.
  ///
  /// [offset] defines how many items to skip, after which [limit] (or all)
  /// items are read from the database.
  ///
  /// ```dart
  /// var persons = await Persons.db.find(
  ///   session,
  ///   where: (t) => t.lastName.equals('Jones'),
  ///   orderBy: (t) => t.firstName,
  ///   limit: 100,
  /// );
  /// ```
  Future<List<SavedPlan>> find(
    _is.DatabaseSession session, {
    _is.WhereExpressionBuilder<SavedPlanTable>? where,
    int? limit,
    int? offset,
    _is.OrderByBuilder<SavedPlanTable>? orderBy,
    _is.OrderByListBuilder<SavedPlanTable>? orderByList,
    _is.Transaction? transaction,
    _is.LockMode? lockMode,
    _is.LockBehavior? lockBehavior,
  }) async {
    return session.db.find<SavedPlan>(
      where: where?.call(SavedPlan.t),
      orderBy: orderBy?.call(SavedPlan.t),
      orderByList: orderByList?.call(SavedPlan.t),
      limit: limit,
      offset: offset,
      transaction: transaction,
      lockMode: lockMode,
      lockBehavior: lockBehavior,
    );
  }

  /// Emits [SavedPlan]s matching the given query parameters every time the
  /// source tables are modified.
  ///
  /// Use [where] to specify which items to include in the return value.
  /// If none is specified, all items will be returned.
  ///
  /// To specify the order of the items use [orderBy] or [orderByList]
  /// when sorting by multiple columns.
  ///
  /// The maximum number of items can be set by [limit]. If no limit is set,
  /// all items matching the query will be returned.
  ///
  /// [offset] defines how many items to skip, after which [limit] (or all)
  /// items are read from the database.
  ///
  /// Use [throttle] to specify the minimum interval between queries. It can
  /// also be set to `null`, in which case the stream will only be throttled
  /// when its subscription is paused.
  ///
  /// Source tables are collected from the queried table, [where], [orderBy],
  /// [orderByList], and the [include] graph. [alsoTriggerOnTables] is added
  /// to that set. Pass [Table] instances such as `SavedPlan.t`.
  ///
  /// Raw [Expression] SQL is not inspected. Tables referenced only in raw
  /// SQL must be passed via [alsoTriggerOnTables].
  ///
  /// The stream always reads committed state and never joins an ambient
  /// [Transaction]. Emissions for a write fire after that write commits.
  ///
  /// Currently only supported on SQLite. Calling this method on PostgreSQL
  /// throws an [UnsupportedError].
  ///
  /// ```dart
  /// var subscription = Persons.db.watch(
  ///   session,
  ///   where: (t) => t.lastName.equals('Jones'),
  ///   orderBy: (t) => t.firstName,
  ///   limit: 100,
  /// ).listen((persons) {
  ///   // Handle the latest matching rows.
  /// });
  /// ```
  _ida.Stream<List<SavedPlan>> watch(
    _is.DatabaseSession session, {
    _is.WhereExpressionBuilder<SavedPlanTable>? where,
    int? limit,
    int? offset,
    _is.OrderByBuilder<SavedPlanTable>? orderBy,
    _is.OrderByListBuilder<SavedPlanTable>? orderByList,
    Duration? throttle = const Duration(milliseconds: 30),
    Iterable<_is.Table>? alsoTriggerOnTables,
  }) {
    return session.db.watch<SavedPlan>(
      where: where?.call(SavedPlan.t),
      orderBy: orderBy?.call(SavedPlan.t),
      orderByList: orderByList?.call(SavedPlan.t),
      limit: limit,
      offset: offset,
      throttle: throttle,
      alsoTriggerOnTables: alsoTriggerOnTables,
    );
  }

  /// Returns the first matching [SavedPlan] matching the given query parameters.
  ///
  /// Use [where] to specify which items to include in the return value.
  /// If none is specified, all items will be returned.
  ///
  /// To specify the order use [orderBy] or [orderByList]
  /// when sorting by multiple columns.
  ///
  /// [offset] defines how many items to skip, after which the next one will be picked.
  ///
  /// ```dart
  /// var youngestPerson = await Persons.db.findFirstRow(
  ///   session,
  ///   where: (t) => t.lastName.equals('Jones'),
  ///   orderBy: (t) => t.age,
  /// );
  /// ```
  Future<SavedPlan?> findFirstRow(
    _is.DatabaseSession session, {
    _is.WhereExpressionBuilder<SavedPlanTable>? where,
    int? offset,
    _is.OrderByBuilder<SavedPlanTable>? orderBy,
    _is.OrderByListBuilder<SavedPlanTable>? orderByList,
    _is.Transaction? transaction,
    _is.LockMode? lockMode,
    _is.LockBehavior? lockBehavior,
  }) async {
    return session.db.findFirstRow<SavedPlan>(
      where: where?.call(SavedPlan.t),
      orderBy: orderBy?.call(SavedPlan.t),
      orderByList: orderByList?.call(SavedPlan.t),
      offset: offset,
      transaction: transaction,
      lockMode: lockMode,
      lockBehavior: lockBehavior,
    );
  }

  /// Finds a single [SavedPlan] by its [id] or null if no such row exists.
  Future<SavedPlan?> findById(
    _is.DatabaseSession session,
    int id, {
    _is.Transaction? transaction,
    _is.LockMode? lockMode,
    _is.LockBehavior? lockBehavior,
  }) async {
    return session.db.findById<SavedPlan>(
      id,
      transaction: transaction,
      lockMode: lockMode,
      lockBehavior: lockBehavior,
    );
  }

  /// Inserts all [SavedPlan]s in the list and returns the inserted rows.
  ///
  /// The returned [SavedPlan]s will have their `id` fields set.
  ///
  /// This is an atomic operation, meaning that if one of the rows fails to
  /// insert, none of the rows will be inserted.
  ///
  /// If [ignoreConflicts] is set to `true`, rows that conflict with existing
  /// rows are silently skipped, and only the successfully inserted rows are
  /// returned.
  ///
  /// If [noReturn] is set to `true`, the inserted rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<SavedPlan>> insert(
    _is.DatabaseSession session,
    List<SavedPlan> rows, {
    _is.Transaction? transaction,
    bool ignoreConflicts = false,
    bool noReturn = false,
  }) async {
    return session.db.insert<SavedPlan>(
      rows,
      transaction: transaction,
      ignoreConflicts: ignoreConflicts,
      noReturn: noReturn,
    );
  }

  /// Inserts a single [SavedPlan] and returns the inserted row.
  ///
  /// The returned [SavedPlan] will have its `id` field set.
  Future<SavedPlan> insertRow(
    _is.DatabaseSession session,
    SavedPlan row, {
    _is.Transaction? transaction,
  }) async {
    return session.db.insertRow<SavedPlan>(
      row,
      transaction: transaction,
    );
  }

  /// Upserts all [SavedPlan]s in the list and returns the resulting rows.
  ///
  /// If a row conflicts on the given [conflictColumns], the existing row is
  /// updated with the new values. Otherwise, a new row is inserted.
  ///
  /// If [updateColumns] is provided, only those columns will be updated on
  /// conflict. If null, all non-conflict, non-id columns are updated.
  ///
  /// If [updateWhere] is provided, the update only applies to rows matching the
  /// given expression. Conflicting rows that don't match are skipped and not
  /// returned, so the resulting list may be shorter than [rows].
  ///
  /// The returned [SavedPlan]s will have their `id` fields set.
  ///
  /// This is an atomic operation, meaning that if one of the rows fails,
  /// none of the rows will be affected.
  ///
  /// If [noReturn] is set to `true`, the resulting rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<SavedPlan>> upsert(
    _is.DatabaseSession session,
    List<SavedPlan> rows, {
    required _is.ColumnSelections<SavedPlanTable> conflictColumns,
    _is.ColumnSelections<SavedPlanTable>? updateColumns,
    _is.WhereExpressionBuilder<SavedPlanTable>? updateWhere,
    _is.Transaction? transaction,
    bool noReturn = false,
  }) async {
    return session.db.upsert<SavedPlan>(
      rows,
      conflictColumns: conflictColumns(SavedPlan.t),
      updateColumns: updateColumns?.call(SavedPlan.t),
      updateWhere: updateWhere?.call(SavedPlan.t),
      transaction: transaction,
      noReturn: noReturn,
    );
  }

  /// Upserts a single [SavedPlan] and returns the resulting row.
  ///
  /// If the row conflicts on the given [conflictColumns], the existing row is
  /// updated. Otherwise, a new row is inserted.
  ///
  /// If [updateColumns] is provided, only those columns will be updated on
  /// conflict. If null, all non-conflict, non-id columns are updated.
  ///
  /// If [updateWhere] is provided, the update only applies when the existing
  /// row matches the expression. Returns `null` if no row was affected — for
  /// example when [updateWhere] does not match the conflicting row.
  ///
  /// The returned [SavedPlan] will have its `id` field set.
  Future<SavedPlan?> upsertRow(
    _is.DatabaseSession session,
    SavedPlan row, {
    required _is.ColumnSelections<SavedPlanTable> conflictColumns,
    _is.ColumnSelections<SavedPlanTable>? updateColumns,
    _is.WhereExpressionBuilder<SavedPlanTable>? updateWhere,
    _is.Transaction? transaction,
  }) async {
    return session.db.upsertRow<SavedPlan>(
      row,
      conflictColumns: conflictColumns(SavedPlan.t),
      updateColumns: updateColumns?.call(SavedPlan.t),
      updateWhere: updateWhere?.call(SavedPlan.t),
      transaction: transaction,
    );
  }

  /// Updates all [SavedPlan]s in the list and returns the updated rows. If
  /// [columns] is provided, only those columns will be updated. Defaults to
  /// all columns.
  /// This is an atomic operation, meaning that if one of the rows fails to
  /// update, none of the rows will be updated.
  ///
  /// If [noReturn] is set to `true`, the updated rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<SavedPlan>> update(
    _is.DatabaseSession session,
    List<SavedPlan> rows, {
    _is.ColumnSelections<SavedPlanTable>? columns,
    _is.Transaction? transaction,
    bool noReturn = false,
  }) async {
    return session.db.update<SavedPlan>(
      rows,
      columns: columns?.call(SavedPlan.t),
      transaction: transaction,
      noReturn: noReturn,
    );
  }

  /// Updates a single [SavedPlan]. The row needs to have its id set.
  /// Optionally, a list of [columns] can be provided to only update those
  /// columns. Defaults to all columns.
  Future<SavedPlan> updateRow(
    _is.DatabaseSession session,
    SavedPlan row, {
    _is.ColumnSelections<SavedPlanTable>? columns,
    _is.Transaction? transaction,
  }) async {
    return session.db.updateRow<SavedPlan>(
      row,
      columns: columns?.call(SavedPlan.t),
      transaction: transaction,
    );
  }

  /// Updates a single [SavedPlan] by its [id] with the specified [columnValues].
  /// Returns the updated row or null if no row with the given id exists.
  Future<SavedPlan?> updateById(
    _is.DatabaseSession session,
    int id, {
    required _is.ColumnValueListBuilder<SavedPlanUpdateTable> columnValues,
    _is.Transaction? transaction,
  }) async {
    return session.db.updateById<SavedPlan>(
      id,
      columnValues: columnValues(SavedPlan.t.updateTable),
      transaction: transaction,
    );
  }

  /// Updates all [SavedPlan]s matching the [where] expression with the specified [columnValues].
  /// Returns the list of updated rows.
  ///
  /// If [noReturn] is set to `true`, the updated rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<SavedPlan>> updateWhere(
    _is.DatabaseSession session, {
    required _is.ColumnValueListBuilder<SavedPlanUpdateTable> columnValues,
    required _is.WhereExpressionBuilder<SavedPlanTable> where,
    int? limit,
    int? offset,
    _is.OrderByBuilder<SavedPlanTable>? orderBy,
    _is.OrderByListBuilder<SavedPlanTable>? orderByList,
    _is.Transaction? transaction,
    bool noReturn = false,
  }) async {
    return session.db.updateWhere<SavedPlan>(
      columnValues: columnValues(SavedPlan.t.updateTable),
      where: where(SavedPlan.t),
      limit: limit,
      offset: offset,
      orderBy: orderBy?.call(SavedPlan.t),
      orderByList: orderByList?.call(SavedPlan.t),
      transaction: transaction,
      noReturn: noReturn,
    );
  }

  /// Deletes all [SavedPlan]s in the list and returns the deleted rows.
  ///
  /// To specify the order of the returned rows use [orderBy] or [orderByList]
  /// when sorting by multiple columns.
  ///
  /// This is an atomic operation, meaning that if one of the rows fail to
  /// be deleted, none of the rows will be deleted.
  ///
  /// If [noReturn] is set to `true`, the deleted rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<SavedPlan>> delete(
    _is.DatabaseSession session,
    List<SavedPlan> rows, {
    _is.OrderByBuilder<SavedPlanTable>? orderBy,
    _is.OrderByListBuilder<SavedPlanTable>? orderByList,
    _is.Transaction? transaction,
    bool noReturn = false,
  }) async {
    return session.db.delete<SavedPlan>(
      rows,
      orderBy: orderBy?.call(SavedPlan.t),
      orderByList: orderByList?.call(SavedPlan.t),
      transaction: transaction,
      noReturn: noReturn,
    );
  }

  /// Deletes a single [SavedPlan].
  Future<SavedPlan> deleteRow(
    _is.DatabaseSession session,
    SavedPlan row, {
    _is.Transaction? transaction,
  }) async {
    return session.db.deleteRow<SavedPlan>(
      row,
      transaction: transaction,
    );
  }

  /// Deletes all rows matching the [where] expression.
  ///
  /// To specify the order of the returned rows use [orderBy] or [orderByList]
  /// when sorting by multiple columns.
  ///
  /// If [noReturn] is set to `true`, the deleted rows are not read back from
  /// the database and an empty list is returned. This avoids the overhead of
  /// transferring and deserializing the rows when the result is not needed.
  Future<List<SavedPlan>> deleteWhere(
    _is.DatabaseSession session, {
    required _is.WhereExpressionBuilder<SavedPlanTable> where,
    _is.OrderByBuilder<SavedPlanTable>? orderBy,
    _is.OrderByListBuilder<SavedPlanTable>? orderByList,
    _is.Transaction? transaction,
    bool noReturn = false,
  }) async {
    return session.db.deleteWhere<SavedPlan>(
      where: where(SavedPlan.t),
      orderBy: orderBy?.call(SavedPlan.t),
      orderByList: orderByList?.call(SavedPlan.t),
      transaction: transaction,
      noReturn: noReturn,
    );
  }

  /// Counts the number of rows matching the [where] expression. If omitted,
  /// will return the count of all rows in the table.
  Future<int> count(
    _is.DatabaseSession session, {
    _is.WhereExpressionBuilder<SavedPlanTable>? where,
    int? limit,
    _is.Transaction? transaction,
  }) async {
    return session.db.count<SavedPlan>(
      where: where?.call(SavedPlan.t),
      limit: limit,
      transaction: transaction,
    );
  }

  /// Acquires row-level locks on [SavedPlan] rows matching the [where] expression.
  Future<void> lockRows(
    _is.DatabaseSession session, {
    required _is.WhereExpressionBuilder<SavedPlanTable> where,
    required _is.LockMode lockMode,
    required _is.Transaction transaction,
    _is.LockBehavior lockBehavior = _is.LockBehavior.wait,
  }) async {
    return session.db.lockRows<SavedPlan>(
      where: where(SavedPlan.t),
      lockMode: lockMode,
      lockBehavior: lockBehavior,
      transaction: transaction,
    );
  }
}
