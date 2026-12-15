export const metadata = { title: "Confidentialité et données" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-10 leading-7">
      <header>
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-ift">Protection des données</p>
        <h1 className="mt-2 font-display text-4xl">Confidentialité et données</h1>
        <p className="mt-3 text-muted">
          Ce texte décrit le prototype réalisé pour le hackathon. Il s'appuie sur la loi togolaise n° 2019-014 relative à
          la protection des données à caractère personnel et sur les principes du RGPD.
        </p>
      </header>
      <section>
        <h2 className="font-display text-2xl">Qui est responsable</h2>
        <p className="mt-2">
          Dans cette démonstration, le responsable du traitement est l'équipe du prototype. Dans un déploiement réel, ce
          serait l'Institut français du Togo. Contact de démonstration : dpo@ift-demo.tg. Cette adresse n'est pas
          surveillée.
        </p>
      </section>
      <section>
        <h2 className="font-display text-2xl">Ce qui est collecté</h2>
        <p className="mt-2">
          Pour une présence : le nom, la commune, la tranche d'âge, le genre si la personne le renseigne, et le courriel
          s'il est fourni. Rien d'autre. Pas de téléphone, pas de photo de la personne, pas de pièce d'identité.
        </p>
      </section>
      <section>
        <h2 className="font-display text-2xl">Pourquoi</h2>
        <p className="mt-2">
          La base légale est le consentement, affiché avant l'envoi et horodaté. La finalité est de mesurer l'impact des
          activités auprès de la jeunesse : nombre de présences, répartition par âge et par genre, sans publier de liste.
        </p>
      </section>
      <section>
        <h2 className="font-display text-2xl">Qui peut voir quoi</h2>
        <p className="mt-2">
          Le site public ne montre que des totaux. Une case de moins de cinq personnes est masquée. La commune n'est pas
          publiée, même en statistique. La liste nominative est visible par l'administration de l'Institut et par le
          responsable de la communauté organisatrice. Le registre des conventions est réservé à l'administration ; un
          responsable ne voit que les conventions de sa communauté, en lecture.
        </p>
      </section>
      <section>
        <h2 className="font-display text-2xl">Intelligence artificielle</h2>
        <p className="mt-2">
          Le bilan et le compte rendu peuvent être mis en forme par Gemini (Google). Seuls des agrégats et les notes
          saisies par l'organisateur partent. Les courriels et les numéros détectés dans les notes sont retirés avant
          l'envoi. Aucune liste de participants n'est transmise. Sans clé ou en cas d'erreur, un texte est produit
          localement à partir des mêmes chiffres.
        </p>
      </section>
      <section>
        <h2 className="font-display text-2xl">Durée et suppression</h2>
        <p className="mt-2">
          Après l'émargement, un code personnel permet de supprimer sa présence à l'adresse indiquée. L'administration
          peut aussi supprimer une ligne. Il n'y a pas encore d'effacement automatique programmé : la suppression
          individuelle est disponible tout de suite. Les données restent jusqu'à cette demande, ou jusqu'à une revue par
          l'équipe.
        </p>
      </section>
      <section>
        <h2 className="font-display text-2xl">Cookies</h2>
        <p className="mt-2">
          Un cookie de session sert à la connexion des comptes. Un cookie technique, limité à deux jours, évite un double
          émargement sur le même appareil. Pas de cookie publicitaire. Les pages déjà consultées peuvent rester
          disponibles hors ligne grâce à un service worker : il ne met pas en cache l'espace connecté ni l'émargement.
        </p>
      </section>
      <section>
        <h2 className="font-display text-2xl">Vos droits</h2>
        <p className="mt-2">
          Accès, rectification et suppression. La voie la plus directe pour une présence est le code remis à l'écran.
          Pour le reste, écrire à l'adresse de contact ci-dessus dans un déploiement réel, auprès du délégué à la
          protection des données de l'Institut.
        </p>
      </section>
    </article>
  );
}
