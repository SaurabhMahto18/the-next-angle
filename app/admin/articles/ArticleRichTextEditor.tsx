"use client";

import {
  MDXEditor,
  headingsPlugin,
  listsPlugin,
  quotePlugin,
  thematicBreakPlugin,
  linkPlugin,
  linkDialogPlugin,
  imagePlugin,
  markdownShortcutPlugin,
  toolbarPlugin,
  BoldItalicUnderlineToggles,
  BlockTypeSelect,
  CreateLink,
  InsertImage,
  ListsToggle,
  UndoRedo,
  Separator,
} from "@mdxeditor/editor";

import "@mdxeditor/editor/style.css";

type ArticleRichTextEditorProps = {
  value: string;
  onChange: (value: string) => void;
};

export default function ArticleRichTextEditor({
  value,
  onChange,
}: ArticleRichTextEditorProps) {
  async function imageUploadHandler(file: File): Promise<string> {
    const formData = new FormData();

    formData.append("file", file);

    const response = await fetch("/api/admin/article-images", {
      method: "POST",
      body: formData,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.error || "Image upload failed."
      );
    }

    return result.url;
  }

  return (
    <div className="overflow-hidden border border-[#0A0A0A]/15 bg-white">
      <MDXEditor
        markdown={value}
        onChange={onChange}
        className="tna-editor"
        contentEditableClassName="tna-editor-content"
        plugins={[
          headingsPlugin(),

          listsPlugin(),

          quotePlugin(),

          thematicBreakPlugin(),

          linkPlugin(),

          linkDialogPlugin(),

          imagePlugin({
            imageUploadHandler,
          }),

          markdownShortcutPlugin(),

          toolbarPlugin({
            toolbarContents: () => (
              <>
                <UndoRedo />

                <Separator />

                <BlockTypeSelect />

                <Separator />

                <BoldItalicUnderlineToggles />

                <Separator />

                <ListsToggle />

                <Separator />

                <CreateLink />

                <InsertImage />
              </>
            ),
          }),
        ]}
      />
    </div>
  );
}