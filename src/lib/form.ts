import { zodResolver } from "@hookform/resolvers/zod";
import type { Resolver, FieldValues } from "react-hook-form";
import type { ZodType } from "zod";

/**
 * react-hook-form resolver for our Zod 4 schemas.
 *
 * @hookform/resolvers@5.4.0 ships its type definitions against Zod 3's internal
 * `$ZodType` brand, so passing a Zod 4 schema trips a nominal "version 4 is not
 * assignable to version 0" type error even though the resolver detects Zod 4 at
 * runtime and validates correctly. We bridge that single brand mismatch here,
 * in one documented place, rather than scattering casts across every form.
 */
export function zResolver<T extends FieldValues>(schema: ZodType): Resolver<T> {
  return zodResolver(schema as never) as unknown as Resolver<T>;
}
