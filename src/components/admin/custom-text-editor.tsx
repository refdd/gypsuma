"use client";

import { useId } from "react";
import { Editor } from "@tinymce/tinymce-react";
import {
  type Control,
  Controller,
  type FieldValues,
  type Path,
  type RegisterOptions,
} from "react-hook-form";

/** TinyMCE Cloud key (domain-restricted on the TinyMCE side). */
const TINYMCE_API_KEY = "lsm8vcnnrspl2e72cz1p8xd5smhdk3xj3hob14i7fwy29lap";

interface CustomTextEditorProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  rules?: Omit<
    RegisterOptions<T, Path<T>>,
    "valueAsNumber" | "valueAsDate" | "setValueAs" | "disabled"
  >;
  /** Text direction for the editing area — use "rtl" for Arabic fields. */
  dir?: "ltr" | "rtl";
  placeholder?: string;
}

/**
 * Rich-text editor bound to a react-hook-form field. Stores HTML — the
 * storefront renders it inside a `.rich-content` block (see globals.css).
 */
export function CustomTextEditor<T extends FieldValues>({
  name,
  control,
  label = "Content",
  rules,
  dir = "ltr",
  placeholder,
}: CustomTextEditorProps<T>) {
  // TinyMCE otherwise generates a random textarea id, which differs between
  // the server and client renders and breaks hydration.
  const editorId = useId().replace(/:/g, "");

  return (
    <div className="w-full">
      {label && <div className="mb-2 text-[13px] text-mocha">{label}</div>}
      <Controller
        name={name}
        control={control}
        rules={rules}
        render={({ field: { onChange, value }, fieldState: { error } }) => (
          <>
            <div
              className={`overflow-hidden rounded-[10px] border ${
                error ? "border-red-500" : "border-border-field"
              }`}
            >
              <Editor
                id={`tinymce-${editorId}`}
                apiKey={TINYMCE_API_KEY}
                value={typeof value === "string" ? value : ""}
                onEditorChange={(content) => onChange(content)}
                init={{
                  height: 380,
                  menubar: false,
                  branding: false,
                  statusbar: true,
                  resize: true,
                  directionality: dir,
                  placeholder,
                  skin: "oxide",
                  plugins: [
                    "advlist",
                    "autolink",
                    "lists",
                    "link",
                    "image",
                    "charmap",
                    "preview",
                    "anchor",
                    "searchreplace",
                    "visualblocks",
                    "code",
                    "fullscreen",
                    "insertdatetime",
                    "media",
                    "table",
                    "help",
                    "wordcount",
                    "directionality",
                  ],
                  toolbar:
                    "undo redo | blocks | bold italic underline strikethrough | " +
                    "forecolor backcolor | alignleft aligncenter alignright alignjustify | " +
                    "bullist numlist outdent indent | removeformat | link image media table | " +
                    "ltr rtl | code fullscreen preview | help",
                  content_style: `
                    body {
                      font-family: Helvetica, Arial, sans-serif;
                      font-size: 15px;
                      line-height: 1.75;
                      color: #242e52;
                      margin: 14px 18px;
                    }
                    body[dir="rtl"] { text-align: right; }
                    a { color: #a97f2c; }
                  `,
                }}
              />
            </div>
            {error && (
              <p className="mt-1.5 text-[12.5px] text-red-500">
                {error.message}
              </p>
            )}
          </>
        )}
      />
    </div>
  );
}
