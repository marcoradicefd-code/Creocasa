// On-demand revalidation webhook for Sanity (ready to deploy; inert until the webhook is
// configured and SANITY_REVALIDATE_SECRET is set). A Sanity GROQ-powered webhook POSTs the
// changed document's _type here; we revalidateTag(_type) to instantly refresh the matching
// cached queries in src/lib/data.ts (tags: 'property' / 'testimonial').
//
// Configure at manage.sanity.io -> API -> Webhooks -> Create with EXACTLY:
//   URL:        https://<production-domain>/api/revalidate
//   filter:     _type in ["property","testimonial"]
//   projection: {_type}
//   trigger on: create, update, delete
//   HTTP method: POST
//   secret:     same value as SANITY_REVALIDATE_SECRET (server-side env, never NEXT_PUBLIC_)
import { revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

export async function POST(req: NextRequest) {
  try {
    const { isValidSignature, body } = await parseBody<{ _type: string }>(
      req,
      process.env.SANITY_REVALIDATE_SECRET,
    );
    if (!isValidSignature) return new Response("Invalid signature", { status: 401 });
    if (!body?._type) return new Response("Bad Request", { status: 400 });
    await revalidateTag(body._type);
    return NextResponse.json({ body });
  } catch (err) {
    console.error(err);
    return new Response((err as Error).message, { status: 500 });
  }
}
