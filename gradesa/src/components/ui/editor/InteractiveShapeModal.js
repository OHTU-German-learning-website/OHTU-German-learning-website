"use client";

import React, { useState, useRef } from "react";
import { withBasePath } from "@/shared/utils/basePath";
import "./interactive-shape-modal.css";

const DEFAULT_STYLING = {
  backgroundColor: "#4a90e2",
  borderColor: "#2c5aa0",
  borderWidth: 2,
  textColor: "#ffffff",
  fontSize: 16,
  fontWeight: "bold",
  hoverBgColor: "#2c5aa0",
  hoverScale: 1.05,
  hoverShadow: true,
  hoverOpacity: 1,
};

export default function InteractiveShapeModal({ quill, onClose }) {
  const [shape, setShape] = useState("square");
  const [link, setLink] = useState("");
  const [text, setText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [width, setWidth] = useState(150);
  const [height, setHeight] = useState(150);
  const [styling, setStyling] = useState(DEFAULT_STYLING);
  const [imageFile, setImageFile] = useState(null);
  const fileInputRef = useRef(null);

  // Auto-adjust dimensions based on shape type
  const handleShapeChange = (newShape) => {
    setShape(newShape);
    if (newShape === "square") {
      setWidth(120);
      setHeight(120);
    } else if (newShape === "rectangle") {
      setWidth(180);
      setHeight(100);
    } else if (newShape === "circle") {
      setWidth(120);
      setHeight(120);
    } else if (newShape === "hexagon") {
      setWidth(120);
      setHeight(120);
    }
  };

  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImageFile(file);

    // Create preview URL
    const reader = new FileReader();
    reader.onload = (event) => {
      setImageUrl(event.target?.result);
    };
    reader.readAsDataURL(file);
  };

  const handleInsert = () => {
    if (!link.trim()) {
      alert("Please enter a link destination");
      return;
    }

    if (!quill) {
      alert("Editor not ready");
      return;
    }

    const shapeData = {
      shape,
      link: link.trim(),
      text,
      imageUrl,
      position: "inline",
      width: parseInt(width),
      height: parseInt(height),
      styling,
      offsetX: 0,
      offsetY: 0,
    };

    // Get the cursor position - if no selection, insert at end
    let selection = quill.getSelection();
    if (!selection) {
      const length = quill.getLength();
      selection = { index: length, length: 0 };
    }

    try {
      quill.insertEmbed(selection.index, "interactive-shape", shapeData);
      quill.setSelection(selection.index + 1);
    } catch (error) {
      console.error("Error inserting shape:", error);
      alert("Error inserting shape. Please try again.");
      return;
    }

    onClose();
  };

  const handleStyleChange = (key, value) => {
    setStyling((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const updateStyling = (key, value) => {
    handleStyleChange(key, value);
  };

  return (
    <div className="interactive-shape-modal-overlay" onClick={onClose}>
      <div
        className="interactive-shape-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>Insert Interactive Shape</h2>
          <button
            className="modal-close"
            onClick={onClose}
            aria-label="Close dialog"
          >
            ✕
          </button>
        </div>

        <div className="modal-content">
          {/* Shape Selection */}
          <div className="form-section">
            <label>
              <span className="label-text">Shape Type</span>
              <select
                value={shape}
                onChange={(e) => handleShapeChange(e.target.value)}
                className="form-select"
              >
                <option value="square">Square</option>
                <option value="rectangle">Rectangle</option>
                <option value="circle">Circle</option>
                <option value="hexagon">Hexagon</option>
              </select>
            </label>
          </div>

          {/* Live Preview */}
          <div className="form-section">
            <span className="label-text">Preview</span>
            <div className="preview-container">
              <InteractiveShapePreview
                shape={shape}
                text={text}
                imageUrl={imageUrl}
                styling={styling}
                width={width}
                height={height}
              />
            </div>
          </div>

          {/* Link */}
          <div className="form-section">
            <label>
              <span className="label-text">Link Destination *</span>
              <input
                type="text"
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="/pages/lernen/grammar"
                className="form-input"
              />
            </label>
          </div>

          {/* Size */}
          <div className="form-section form-row">
            <label>
              <span className="label-text">Width (px)</span>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(e.target.value)}
                min="20"
                className="form-input-number"
              />
            </label>
            <label>
              <span className="label-text">Height (px)</span>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                min="20"
                className="form-input-number"
              />
            </label>
          </div>

          {/* Content Section */}
          <div className="form-section">
            <div className="subsection-title">Content</div>

            <label>
              <span className="label-text">Text</span>
              <input
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Button text (optional)"
                className="form-input"
              />
            </label>

            <div className="form-group">
              <span className="label-text">Image (optional)</span>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                accept="image/*"
                style={{ display: "none" }}
              />
              <div className="image-controls">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary"
                >
                  Upload Image
                </button>
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setImageUrl("");
                      setImageFile(null);
                      if (fileInputRef.current) {
                        fileInputRef.current.value = "";
                      }
                    }}
                    className="btn-secondary-danger"
                  >
                    Clear Image
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Styling Section */}
          <div className="form-section">
            <div className="subsection-title">Styling</div>

            <div className="form-row">
              <label>
                <span className="label-text">Background Color</span>
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    value={styling.backgroundColor}
                    onChange={(e) =>
                      updateStyling("backgroundColor", e.target.value)
                    }
                    className="form-color-input"
                  />
                  <span className="color-value">{styling.backgroundColor}</span>
                </div>
              </label>

              <label>
                <span className="label-text">Border Color</span>
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    value={styling.borderColor}
                    onChange={(e) =>
                      updateStyling("borderColor", e.target.value)
                    }
                    className="form-color-input"
                  />
                  <span className="color-value">{styling.borderColor}</span>
                </div>
              </label>
            </div>

            <div className="form-row">
              <label>
                <span className="label-text">Border Width (px)</span>
                <input
                  type="number"
                  value={styling.borderWidth}
                  onChange={(e) =>
                    updateStyling("borderWidth", parseInt(e.target.value))
                  }
                  min="0"
                  max="20"
                  className="form-input-number"
                />
              </label>

              <label>
                <span className="label-text">Text Color</span>
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    value={styling.textColor}
                    onChange={(e) => updateStyling("textColor", e.target.value)}
                    className="form-color-input"
                  />
                  <span className="color-value">{styling.textColor}</span>
                </div>
              </label>
            </div>

            <div className="form-row">
              <label>
                <span className="label-text">Font Size (px)</span>
                <input
                  type="number"
                  value={styling.fontSize || 16}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateStyling("fontSize", val ? parseInt(val) : 16);
                  }}
                  min="8"
                  max="72"
                  className="form-input-number"
                />
              </label>

              <label>
                <span className="label-text">Font Weight</span>
                <select
                  value={styling.fontWeight}
                  onChange={(e) => updateStyling("fontWeight", e.target.value)}
                  className="form-select"
                >
                  <option value="normal">Normal</option>
                  <option value="bold">Bold</option>
                  <option value="lighter">Lighter</option>
                </select>
              </label>
            </div>

            {/* Hover Effects */}
            <div className="subsection-title" style={{ marginTop: "16px" }}>
              Hover Effects
            </div>

            <div className="form-row">
              <label>
                <span className="label-text">Hover Background</span>
                <div className="color-input-wrapper">
                  <input
                    type="color"
                    value={styling.hoverBgColor}
                    onChange={(e) =>
                      updateStyling("hoverBgColor", e.target.value)
                    }
                    className="form-color-input"
                  />
                  <span className="color-value">{styling.hoverBgColor}</span>
                </div>
              </label>

              <label>
                <span className="label-text">Hover Scale (%)</span>
                <input
                  type="number"
                  value={Math.round(styling.hoverScale * 100)}
                  onChange={(e) =>
                    updateStyling("hoverScale", parseInt(e.target.value) / 100)
                  }
                  min="90"
                  max="150"
                  step="5"
                  className="form-input-number"
                />
              </label>
            </div>

            <div className="form-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={styling.hoverShadow}
                  onChange={(e) =>
                    updateStyling("hoverShadow", e.target.checked)
                  }
                />
                <span>Add shadow on hover</span>
              </label>

              <label>
                <span className="label-text">Hover Opacity (%)</span>
                <input
                  type="number"
                  value={Math.round(styling.hoverOpacity * 100)}
                  onChange={(e) =>
                    updateStyling(
                      "hoverOpacity",
                      parseInt(e.target.value) / 100
                    )
                  }
                  min="0"
                  max="100"
                  step="5"
                  className="form-input-number"
                />
              </label>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            onClick={() => setStyling(DEFAULT_STYLING)}
            className="btn-secondary"
          >
            Reset to Defaults
          </button>
          <div className="modal-actions">
            <button type="button" onClick={onClose} className="btn-secondary">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleInsert}
              className="btn-primary"
            >
              Insert Shape
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function InteractiveShapePreview({
  shape,
  text,
  imageUrl,
  styling,
  width,
  height,
}) {
  const getShapeStyle = () => {
    const baseStyle = {
      width: `${width}px`,
      height: `${height}px`,
      backgroundColor: styling.backgroundColor,
      borderColor: styling.borderColor,
      borderWidth: `${styling.borderWidth}px`,
      borderStyle: "solid",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden",
      cursor: "pointer",
    };

    if (shape === "circle") {
      baseStyle.borderRadius = "50%";
    } else if (shape === "hexagon") {
      baseStyle.clipPath =
        "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";
    } else if (shape === "square") {
      // Square - equal dimensions
      baseStyle.width = "120px";
      baseStyle.height = "120px";
      baseStyle.borderRadius = "0px";
    } else if (shape === "rectangle") {
      // Rectangle - wider than tall
      baseStyle.width = "180px";
      baseStyle.height = "100px";
      baseStyle.borderRadius = "0px";
    }

    return baseStyle;
  };

  return (
    <div style={getShapeStyle()}>
      {imageUrl && (
        <img
          src={imageUrl}
          alt="preview"
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            objectFit: "cover",
            clipPath:
              shape === "circle"
                ? "circle(50%)"
                : shape === "hexagon"
                  ? "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)"
                  : "none",
          }}
        />
      )}
      {text && (
        <span
          style={{
            position: "relative",
            zIndex: 1,
            color: styling.textColor,
            fontSize: `${styling.fontSize}px`,
            fontWeight: styling.fontWeight,
            textAlign: "center",
            padding: "12px",
            pointerEvents: "none",
          }}
        >
          {text}
        </span>
      )}
    </div>
  );
}
