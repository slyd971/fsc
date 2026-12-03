import { AddIcon, CommentIcon, EarthGlobeIcon, HomeIcon, ImagesIcon } from "@sanity/icons";
import { Box, Button, Card, Heading, Stack, Text } from "@sanity/ui";
import { useEffect, useState, type ComponentType } from "react";
import { useClient } from "sanity";
import { useIntentLink } from "sanity/router";

type IntentParams = { type: string; id?: string };

/** A full-width button that opens a document (edit) or a new one (create). */
function ActionButton({
  text,
  icon,
  intent,
  params,
  tone = "default",
}: {
  text: string;
  icon: ComponentType;
  intent: "create" | "edit";
  params: IntentParams;
  tone?: "default" | "primary";
}) {
  const { href, onClick } = useIntentLink({ intent, params });
  return (
    <Button
      as="a"
      href={href}
      onClick={onClick}
      icon={icon}
      text={text}
      tone={tone}
      mode={tone === "primary" ? "default" : "ghost"}
      justify="flex-start"
      padding={4}
    />
  );
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <Stack space={3}>
      <Heading as="h2" size={1}>
        {title}
      </Heading>
      {hint ? (
        <Text size={1} muted>
          {hint}
        </Text>
      ) : null}
      <Stack space={2}>{children}</Stack>
    </Stack>
  );
}

/**
 * First entry of the Studio menu: every "add" action in one place, with the
 * same wording everywhere, plus where the edit / delete buttons are.
 */
export default function StudioHome() {
  const client = useClient({ apiVersion: "2026-03-30" });
  const [folders, setFolders] = useState<Array<{ _id: string; title?: string; count?: number }>>([]);

  useEffect(() => {
    const subscription = client
      .observable.fetch<Array<{ _id: string; title?: string; count?: number }>>(
        `*[_type == "galleryTag" && !(_id in path("drafts.**"))] | order(title.fr asc){ _id, "title": title.fr, "count": count(photos) }`,
      )
      .subscribe(setFolders);
    return () => subscription.unsubscribe();
  }, [client]);

  return (
    <Box padding={[4, 5]} style={{ maxWidth: 640 }}>
      <Stack space={5}>
        <Stack space={3}>
          <Heading as="h1" size={2}>
            Que veux-tu faire ?
          </Heading>
          <Text muted>Clique sur une action. Rien n'est visible sur le site tant que tu n'as pas cliqué sur « Publier ».</Text>
        </Stack>

        <Section title="Photos" hint="Ouvre le dossier, glisse les photos dans la zone « Photos », puis Publier.">
          {folders.map((folder) => (
            <ActionButton
              key={folder._id}
              text={`Ajouter des photos à ${folder.title ?? "ce dossier"}${folder.count ? ` (${folder.count})` : ""}`}
              icon={ImagesIcon}
              intent="edit"
              params={{ type: "galleryTag", id: folder._id }}
            />
          ))}
          <ActionButton text="Nouveau dossier (ville ou événement)" icon={AddIcon} intent="create" params={{ type: "galleryTag" }} />
        </Section>

        <Section title="Trips">
          <ActionButton text="Ajouter un trip" icon={EarthGlobeIcon} intent="create" params={{ type: "trip" }} tone="primary" />
        </Section>

        <Section title="Témoignages">
          <ActionButton
            text="Ajouter un témoignage"
            icon={CommentIcon}
            intent="create"
            params={{ type: "testimonial" }}
            tone="primary"
          />
        </Section>

        <Section title="Accueil" hint="Photo et phrase d'ouverture, texte « À propos », vidéos.">
          <ActionButton text="Modifier l'accueil" icon={HomeIcon} intent="edit" params={{ type: "page", id: "page.home" }} />
        </Section>

        <Card padding={4} radius={2} tone="primary" border>
          <Stack space={3}>
            <Text weight="semibold">Partout, les boutons sont au même endroit</Text>
            <Text size={1}>
              <strong>Ajouter</strong> : ici, ou le bouton <strong>+</strong> en haut de chaque liste.
            </Text>
            <Text size={1}>
              <strong>Modifier</strong> : clique sur l'élément dans la liste, change le texte, puis <strong>Publier</strong> (en
              bas à droite).
            </Text>
            <Text size={1}>
              <strong>Supprimer</strong> : ouvre l'élément, clique sur la petite flèche à droite de <strong>Publier</strong> →{" "}
              <strong>Supprimer</strong>.
            </Text>
            <Text size={1}>
              <strong>Dans une liste</strong> (photos d'un dossier, programme, packs) : <strong>Ajouter</strong> en bas de la
              liste ; pour retirer un élément, ses <strong>⋯</strong> → <strong>Supprimer</strong>. Glisse un élément pour
              changer l'ordre.
            </Text>
          </Stack>
        </Card>
      </Stack>
    </Box>
  );
}
