"use client";

import { useState, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FormField } from "@/components/layout/form-field";
import { createClient } from "@/lib/supabase/client";
import { emailSchema, type EmailValues } from "@/lib/validators/auth";

function FormulaireConnexion() {
  const params = useSearchParams();
  const [envoye, setEnvoye] = useState(false);
  const [erreur, setErreur] = useState<string | null>(
    params.get("erreur") === "compte" ? "Ce compte est désactivé. Contactez le gérant." : null,
  );
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailValues>({ resolver: zodResolver(emailSchema) });

  async function onSubmit({ email }: EmailValues) {
    setErreur(null);
    // Seuls les comptes existants (créés par le gérant) reçoivent un lien : aucune inscription libre.
    const { error } = await createClient().auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error && error.status !== 400 && error.status !== 422) {
      setErreur("Envoi impossible pour le moment. Réessayez dans quelques minutes.");
      return;
    }
    setEnvoye(true);
  }

  return (
    <Card className="p-6">
      <h2 className="mb-4 text-xl font-semibold">Connexion</h2>
      {envoye ? (
        <p role="status">Si cette adresse correspond à un compte, un lien de connexion vient d&apos;être envoyé. Ouvrez-le sur cet appareil.</p>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <FormField id="email" label="Adresse e-mail" type="email" autoComplete="email" error={errors.email?.message} registration={register("email")} />
          {erreur && <p role="alert" className="text-sm text-destructive">{erreur}</p>}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Envoi…" : "Recevoir mon lien de connexion"}
          </Button>
        </form>
      )}
    </Card>
  );
}

export default function PageConnexion() {
  return (
    <Suspense>
      <FormulaireConnexion />
    </Suspense>
  );
}
