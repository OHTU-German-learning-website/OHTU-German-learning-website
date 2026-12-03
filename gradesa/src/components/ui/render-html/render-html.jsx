"use client";
import { Fragment } from "react";
import parse, { domToReact } from "html-react-parser";
import {
  GlossaryParagraph,
  GlossaryListItem,
} from "@/components/ui/glossary/GlossaryText";
import InteractiveShapeDisplay from "@/components/ui/interactive-shape/InteractiveShapeDisplay.jsx";
import { BASE_PATH, withBasePath } from "@/shared/utils/basePath";
import { getSectionAnchors } from "@/shared/utils/sectionAnchors";

const getNodeText = (node) => {
  if (node.type === "text") return node.data;
  return node.children?.map(getNodeText).join("") || "";
};

/**
 * Normalize HTML attributes for use in React elements.
 *
 * Converts common HTML attribute names to their React equivalents (for
 * example `class` -> `className`) and returns a shallow copy so the
 * original attribute object is not mutated.
 *
 * @param {Object} attributes - Raw attributes from the HTML parser.
 * @returns {Object} A normalized attributes object safe to spread on React elements.
 */
const normalizeAttribs = (attributes = {}) => {
  if (!attributes) return {};
  const normalized = { ...attributes };
  // Map common HTML attribute names to React prop names.
  // Some HTML parsers produce `class`, others produce `classname` (lowercase).
  // Ensure we normalize both to `className` and remove the original keys so
  // invalid DOM props (like `classname`) are not spread onto React elements.
  if (normalized.classname && !normalized.className) {
    normalized.className = normalized.classname;
    delete normalized.classname;
  }
  if (normalized.class && !normalized.className) {
    normalized.className = normalized.class;
    delete normalized.class;
  }
  return normalized;
};

const prefixRootRelativePath = (value) => {
  if (typeof value !== "string") return value;
  if (!value.startsWith("/") || value.startsWith("//")) return value;
  if (BASE_PATH && (value === BASE_PATH || value.startsWith(`${BASE_PATH}/`))) {
    return value;
  }
  return withBasePath(value);
};

/**
 * RenderHTML
 *
 * Safely parses HTML produced by the Quill editor (or other sources) and
 * replaces a small set of custom tags with React components or safer
 * equivalents. Uses `html-react-parser` under the hood and processes
 * nested content via a recursive replacer.
 *
 * Supported tag replacements:
 * - `glossaryparagraph` -> `GlossaryParagraph` (React component)
 * - `glossarylistitem` -> `GlossaryListItem` (React component)
 * - `anchor` -> `span.glossary-anchor[data-href=...]` (avoids nested <a> issues)
 *
 * @param {{data: string}} props - Component props containing raw HTML string.
 * @returns {JSX.Element|null} Parsed React nodes wrapped in a `div`, or `null`.
 */
export default function RenderHTML({ data, disableGlossary = false }) {
  if (!data) return null;

  // Strip empty style attributes before parsing so React does not receive
  // an invalid string value for the style prop.
  const cleanedData = data.replace(/\s+style=""/g, "");

  const renderParagraph = (attributes, children) =>
    disableGlossary ? (
      <p {...attributes}>{children}</p>
    ) : (
      <GlossaryParagraph {...attributes}>{children}</GlossaryParagraph>
    );

  const renderListItem = (attributes, children) =>
    disableGlossary ? (
      <li {...attributes}>{children}</li>
    ) : (
      <GlossaryListItem {...attributes}>{children}</GlossaryListItem>
    );

  // Handlers for specific custom tags. Each handler receives normalized
  // attributes and the already-converted children (as React nodes).
  const sectionHeadings = [];
  parse(cleanedData, {
    replace: (domNode) => {
      if (domNode.type === "tag" && ["h1", "h2", "h3"].includes(domNode.name)) {
        sectionHeadings.push({
          text: getNodeText(domNode),
          id: domNode.attribs?.id,
        });
      }
    },
  });
  const reservedIds = Array.from(
    cleanedData.matchAll(/\bid=["']([^"']+)["']/gi),
    (match) => match[1]
  );
  const sectionAnchors = getSectionAnchors(sectionHeadings, reservedIds);
  let sectionHeadingIndex = 0;

  const handlers = {
    p: renderParagraph,
    li: renderListItem,
    glossaryparagraph: renderParagraph,
    glossarylistitem: renderListItem,
    h1: (attributes, children) => (
      <h1 {...attributes} id={sectionAnchors[sectionHeadingIndex++]?.id}>
        {children}
      </h1>
    ),
    h2: (attributes, children) => (
      <h2 {...attributes} id={sectionAnchors[sectionHeadingIndex++]?.id}>
        {children}
      </h2>
    ),
    h3: (attributes, children) => (
      <h3 {...attributes} id={sectionAnchors[sectionHeadingIndex++]?.id}>
        {children}
      </h3>
    ),
    column: (attributes, children) => {
      const safeAttribs = { ...attributes };
      safeAttribs.className = [safeAttribs.className, "glossary-column"]
        .filter(Boolean)
        .join(" ");
      return <div {...safeAttribs}>{children}</div>; // This replacement should maybe use <Column> if it exists
    },
    // Legacy DB content can contain <Container> tags from old React markup.
    // Render only children to preserve previous look without invalid tag warnings.
    container: (_attributes, children) => <Fragment>{children}</Fragment>,

    a: (attributes, children) => {
      const safeAttribs = { ...attributes };
      if (safeAttribs.href) {
        safeAttribs.href = prefixRootRelativePath(safeAttribs.href);
      }
      return <a {...safeAttribs}>{children}</a>;
    },
    img: (attributes) => {
      const safeAttribs = { ...attributes };
      if (safeAttribs.src) {
        safeAttribs.src = prefixRootRelativePath(safeAttribs.src);
      }
      return <img {...safeAttribs} />;
    },

    anchor: (attributes, children) => {
      const safeAttribs = { ...attributes };
      const href = safeAttribs.href || safeAttribs["data-href"];
      if (href) {
        safeAttribs["data-href"] = prefixRootRelativePath(href);
        delete safeAttribs.href;
      }
      safeAttribs.className = [safeAttribs.className, "glossary-anchor"]
        .filter(Boolean)
        .join(" ");
      return <span {...safeAttribs}>{children}</span>; // This replacement logic should maybe use <Anchor> if it exists
    },

    div: (attributes, children) => {
      // Handle interactive shapes
      if (attributes.className?.includes("ql-interactive-shape")) {
        const shapeData = {
          shape: attributes["data-shape"],
          link: attributes["data-link"],
          text: attributes["data-text"],
          imageUrl: attributes["data-image-url"],
          position: attributes["data-position"] || "inline",
          width: parseInt(attributes["data-width"], 10) || 150,
          height: parseInt(attributes["data-height"], 10) || 150,
          styling: attributes["data-styling"]
            ? JSON.parse(attributes["data-styling"])
            : {},
          offsetX: parseInt(attributes["data-offset-x"], 10) || 0,
          offsetY: parseInt(attributes["data-offset-y"], 10) || 0,
        };
        return <InteractiveShapeDisplay key={attributes.id} {...shapeData} />;
      }
      // Default div rendering
      const safeAttribs = { ...attributes };
      // Convert style string to object if present
      if (safeAttribs.style && typeof safeAttribs.style === "string") {
        const styleObj = {};
        safeAttribs.style.split(";").forEach((style) => {
          if (style.trim()) {
            const [key, value] = style.split(":");
            if (key && value) {
              const camelKey = key
                .trim()
                .split("-")
                .reduce((acc, word, i) =>
                  i === 0
                    ? word
                    : acc + word.charAt(0).toUpperCase() + word.slice(1)
                );
              styleObj[camelKey] = value.trim();
            }
          }
        });
        safeAttribs.style = styleObj;
      }
      return <div {...safeAttribs}>{children}</div>;
    },
  };

  const replacer = (domNode) => {
    if (domNode.type !== "tag") return;
    const name = domNode.name;
    const normalizedAttributes = normalizeAttribs(domNode.attribs || {});
    const children = domNode.children
      ? domToReact(domNode.children, { replace: replacer })
      : null;
    const handler = handlers[name];
    return handler ? handler(normalizedAttributes, children) : undefined;
  };

  const parsedContent = parse(cleanedData, { replace: replacer });
  return <div className="rendered-html">{parsedContent}</div>;
}
