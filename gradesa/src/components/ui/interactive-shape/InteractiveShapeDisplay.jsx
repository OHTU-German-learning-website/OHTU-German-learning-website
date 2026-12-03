"use client";

import React, { useMemo } from "react";
import { withBasePath } from "@/shared/utils/basePath";
import "./interactive-shape.css";

export default function InteractiveShapeDisplay({
  shape,
  link,
  text,
  imageUrl,
  position = "inline",
  width = 150,
  height = 150,
  styling = {},
  offsetX = 0,
  offsetY = 0,
}) {
  const getShapeStyle = useMemo(() => {
    const baseStyle = {
      width: `${width}px`,
      height: `${height}px`,
      backgroundColor: styling.backgroundColor || "#4a90e2",
      borderColor: styling.borderColor || "#2c5aa0",
      borderWidth: `${styling.borderWidth || 2}px`,
      borderStyle: "solid",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      position: "relative",
      overflow: "hidden",
      transition: "all 0.3s ease",
      textDecoration: "none",
      color: "inherit",
    };

    // Apply offset as transform if provided
    if (offsetX !== 0 || offsetY !== 0) {
      baseStyle.transform = `translate(${offsetX}px, ${offsetY}px)`;
    }

    // Position styling
    if (position === "block") {
      baseStyle.display = "flex";
      baseStyle.margin = "16px auto";
    } else if (position === "float") {
      baseStyle.float = "left";
      baseStyle.margin = "12px 12px 12px 0";
    } else {
      baseStyle.display = "inline-flex";
      baseStyle.marginRight = "8px";
      baseStyle.verticalAlign = "middle";
    }

    // Shape-specific styling
    if (shape === "circle") {
      baseStyle.borderRadius = "50%";
    } else if (shape === "hexagon") {
      baseStyle.clipPath =
        "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)";
    } else if (shape === "square") {
      baseStyle.borderRadius = "0px";
    } else if (shape === "rectangle") {
      baseStyle.borderRadius = "0px";
    }

    return baseStyle;
  }, [shape, width, height, styling, position, offsetX, offsetY]);

  const handleClick = () => {
    if (link) {
      const fullPath = withBasePath(link);
      window.location.href = fullPath;
    }
  };

  const handleMouseEnter = (e) => {
    const element = e.currentTarget;
    element.style.backgroundColor = styling.hoverBgColor || "#2c5aa0";
    // Preserve offset transform while applying hover scale
    const baseTransform =
      offsetX !== 0 || offsetY !== 0
        ? `translate(${offsetX}px, ${offsetY}px)`
        : "";
    element.style.transform = baseTransform
      ? `${baseTransform} scale(${styling.hoverScale || 1.05})`
      : `scale(${styling.hoverScale || 1.05})`;
    if (styling.hoverShadow) {
      element.style.boxShadow = "0 8px 24px rgba(0, 0, 0, 0.3)";
    }
    element.style.opacity = styling.hoverOpacity || 1;
  };

  const handleMouseLeave = (e) => {
    const element = e.currentTarget;
    element.style.backgroundColor = styling.backgroundColor || "#4a90e2";
    // Restore the original offset transform without scale
    element.style.transform =
      offsetX !== 0 || offsetY !== 0
        ? `translate(${offsetX}px, ${offsetY}px)`
        : "none";
    element.style.boxShadow = "none";
    element.style.opacity = "1";
  };

  return (
    <div
      className="interactive-shape"
      style={getShapeStyle}
      onClick={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          handleClick();
        }
      }}
      aria-label={text || "Interactive shape button"}
    >
      {imageUrl && (
        <img
          src={imageUrl}
          alt={text || "shape image"}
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
            color: styling.textColor || "#ffffff",
            fontSize: `${styling.fontSize || 16}px`,
            fontWeight: styling.fontWeight || "bold",
            textAlign: "center",
            padding: "12px",
            pointerEvents: "none",
            lineHeight: "1.3",
          }}
        >
          {text}
        </span>
      )}
    </div>
  );
}
