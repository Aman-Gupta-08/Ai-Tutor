import { POST as groqValidatePost } from "@/app/api/groq/validate/route";

export const maxDuration = 30;

export async function POST(request: Request): Promise<Response> {
  return groqValidatePost(request);
}
