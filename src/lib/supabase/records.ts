import { createSupabaseServerClient } from "./server";

export type SupabaseTableName =
  | "items"
  | "shopping_cart_items"
  | "notes"
  | "expenses"
  | "bills"
  | "running_records"
  | "workouts";

export type SupabaseRecord = { id: string };

export type RecordMapper<T extends SupabaseRecord> = {
  toDatabase: (record: Partial<T>) => Record<string, unknown>;
  fromDatabase: (row: Record<string, unknown>) => T;
};

type SupabaseFilter = {
  column: string;
  operator: "eq" | "gte" | "lte" | "lt" | "gt";
  value: string | number | boolean;
};

type SupabaseListOptions = {
  filters?: SupabaseFilter[];
  limit?: number;
  order?: {
    column: string;
    ascending?: boolean;
  };
};

function applyFilters<TQuery>(query: TQuery, filters: SupabaseFilter[] = []) {
  return filters.reduce((currentQuery, filter) => {
    const queryWithFilters = currentQuery as {
      eq: (column: string, value: unknown) => TQuery;
      gte: (column: string, value: unknown) => TQuery;
      lte: (column: string, value: unknown) => TQuery;
      lt: (column: string, value: unknown) => TQuery;
      gt: (column: string, value: unknown) => TQuery;
    };

    return queryWithFilters[filter.operator](filter.column, filter.value);
  }, query);
}

export async function listSupabaseRecords<T extends SupabaseRecord>(
  table: SupabaseTableName,
  mapper: RecordMapper<T>,
  options: SupabaseListOptions = {}
) {
  const supabase = createSupabaseServerClient();
  let query = applyFilters(supabase.from(table).select("*"), options.filters);

  if (options.order) {
    query = query.order(options.order.column, {
      ascending: options.order.ascending ?? true,
    });
  }

  if (options.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return (data || []).map((row) => mapper.fromDatabase(row));
}

export async function countSupabaseRecords(
  table: SupabaseTableName,
  filters: SupabaseFilter[] = []
) {
  const supabase = createSupabaseServerClient();
  const query = applyFilters(
    supabase.from(table).select("*", { count: "exact", head: true }),
    filters
  );
  const { count, error } = await query;

  if (error) {
    throw error;
  }

  return count || 0;
}

export async function createSupabaseRecord<T extends SupabaseRecord>(
  table: SupabaseTableName,
  record: T,
  mapper: RecordMapper<T>
) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from(table)
    .insert(mapper.toDatabase(record))
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapper.fromDatabase(data);
}

export async function updateSupabaseRecord<T extends SupabaseRecord>(
  table: SupabaseTableName,
  id: string,
  patch: Partial<T>,
  mapper: RecordMapper<T>
) {
  const supabase = createSupabaseServerClient();
  const { data, error } = await supabase
    .from(table)
    .update(mapper.toDatabase(patch))
    .eq("id", id)
    .select("*")
    .single();

  if (error) {
    throw error;
  }

  return mapper.fromDatabase(data);
}

export async function deleteSupabaseRecord(table: SupabaseTableName, id: string) {
  const supabase = createSupabaseServerClient();
  const { error } = await supabase.from(table).delete().eq("id", id);

  if (error) {
    throw error;
  }

  return { id };
}
