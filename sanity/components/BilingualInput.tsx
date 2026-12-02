import { Card, Grid, Stack } from "@sanity/ui";
import {
  ObjectInputMembers,
  type FieldMember,
  type ObjectInputProps,
  type ObjectMember,
} from "sanity";

function isFieldMember(member: ObjectMember): member is FieldMember {
  return member.kind === "field";
}

export default function BilingualInput(
  props: ObjectInputProps<Record<string, unknown>>,
) {
  const fieldMembers = props.members.filter(isFieldMember);
  const orderedMembers = (["fr", "en"] as const)
    .map((name) => fieldMembers.find((member) => member.name === name))
    .filter((member): member is FieldMember => Boolean(member));
  const remainingMembers = fieldMembers.filter(
    (member) => !orderedMembers.some((ordered) => ordered.name === member.name),
  );

  return (
    <Stack space={2}>
      <Grid columns={[1, 2]} gap={3}>
        {orderedMembers.map((member) => {
          return (
            <Card border padding={3} radius={2} tone="transparent" key={member.key}>
              <Stack space={2}>
                <ObjectInputMembers
                  members={[member]}
                  renderAnnotation={props.renderAnnotation}
                  renderBlock={props.renderBlock}
                  renderField={props.renderField}
                  renderInlineBlock={props.renderInlineBlock}
                  renderInput={props.renderInput}
                  renderItem={props.renderItem}
                  renderPreview={props.renderPreview}
                />
              </Stack>
            </Card>
          );
        })}
      </Grid>

      {remainingMembers.length > 0 ? (
        <ObjectInputMembers
          members={remainingMembers}
          renderAnnotation={props.renderAnnotation}
          renderBlock={props.renderBlock}
          renderField={props.renderField}
          renderInlineBlock={props.renderInlineBlock}
          renderInput={props.renderInput}
          renderItem={props.renderItem}
          renderPreview={props.renderPreview}
        />
      ) : null}
    </Stack>
  );
}
