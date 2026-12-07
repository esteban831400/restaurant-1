import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/**
 * Accès sans écran de connexion (choix du gérant) : ouvre une session sur le compte
 * désigné par ACCES_LIBRE_EMAIL. Un lien de connexion est généré côté serveur (service_role)
 * puis vérifié aussitôt : aucun e-mail n'est envoyé, aucun mot de passe n'est stocké.
 */
export async function GET(request: NextRequest) {
  const { origin } = request.nextUrl;
  const email = process.env.ACCES_LIBRE_EMAIL;
  if (!email) return NextResponse.redirect(`${origin}/connexion?erreur=config`);

  const { data, error } = await createAdminClient().auth.admin.generateLink({ type: "magiclink", email });
  if (error || !data.properties?.hashed_token) {
    return NextResponse.redirect(`${origin}/connexion?erreur=config`);
  }
  const { error: erreurSession } = await createClient().auth.verifyOtp({
    type: "magiclink",
    token_hash: data.properties.hashed_token,
  });
  if (erreurSession) return NextResponse.redirect(`${origin}/connexion?erreur=config`);
  return NextResponse.redirect(`${origin}/`);
}
