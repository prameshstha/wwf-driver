import React, { useEffect, useRef } from "react";

export default function SignatureCapture({ onSave, onClose }) {
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const lastPosRef = useRef({ x: 0, y: 0 });
  const ratioRef = useRef(1);
  const resizeObserverRef = useRef(null);

  // Initialize canvas once and re-init on resize while preserving content
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    const ratio = window.devicePixelRatio || 1;
    ratioRef.current = ratio;

    const init = () => {
      // Preserve existing drawing
      const prevData = canvas.toDataURL();

      const rect = canvas.getBoundingClientRect();
      // set actual pixel size
      canvas.width = Math.round(rect.width * ratio);
      canvas.height = Math.round(rect.height * ratio);
      // keep CSS size unchanged
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      // reset transforms then scale for DPI
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(ratio, ratio);

      // drawing style in CSS pixels (scale already applied)
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 2; // CSS pixels

      // disable browser touch scrolling on the canvas
      canvas.style.touchAction = "none";

      // restore previous drawing if present
      if (prevData && prevData !== "data:,") {
        const img = new Image();
        img.onload = () => {
          // draw the previous image into the resized canvas (CSS px dimensions)
          ctx.drawImage(img, 0, 0, rect.width, rect.height);
        };
        img.src = prevData;
      } else {
        // optional: give a faint guideline or leave empty
      }
    };

    init();

    // Use ResizeObserver to re-init when the element size changes, preserving drawing
    resizeObserverRef.current = new ResizeObserver(init);
    resizeObserverRef.current.observe(canvas);

    return () => {
      if (resizeObserverRef.current) resizeObserverRef.current.disconnect();
    };
  }, []);

  // Utility: get pointer position relative to canvas (CSS pixels)
  const getPointerPos = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  // Pointer event handlers (works for mouse, touch, pen)
  const handlePointerDown = (e) => {
    // only primary button for mouse
    if (e.pointerType === "mouse" && e.button !== 0) return;

    isDrawingRef.current = true;
    lastPosRef.current = getPointerPos(e);
    // capture pointer so we keep receiving move/up even if pointer leaves canvas
    if (e.target.setPointerCapture) {
      try {
        e.target.setPointerCapture(e.pointerId);
      } catch (err) {}
    }
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const pos = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPosRef.current = pos;
  };

  const handlePointerUp = (e) => {
    isDrawingRef.current = false;
    if (e.target.releasePointerCapture) {
      try {
        e.target.releasePointerCapture(e.pointerId);
      } catch (err) {}
    }
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    // clear using pixel size to ensure full clear
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // restore scale
    ctx.scale(ratioRef.current, ratioRef.current);
  };

  // Quick check whether canvas is blank (transparent)
  const isCanvasBlank = (canvas) => {
    const ctx = canvas.getContext("2d");
    // check alpha channel; canvas.width/height are device pixels
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    for (let i = 3; i < imgData.length; i += 4) {
      if (imgData[i] !== 0) return false;
    }
    return true;
  };

  // Save signature: copy to a temp canvas filled with white so PNG is visible on any background
  const saveSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (isCanvasBlank(canvas)) {
      // could show inline message instead of alert in your app
      alert("No signature captured");
      return;
    }

    // make a white-background copy at the device-pixel size so saved image looks crisp
    const temp = document.createElement("canvas");
    temp.width = canvas.width;
    temp.height = canvas.height;
    const tctx = temp.getContext("2d");

    // fill white (prevents transparent background issues)
    // tctx.fillStyle = "#fff";
    // tctx.fillRect(0, 0, temp.width, temp.height);

    // draw the original canvas into temp (this keeps device-pixel fidelity)
    tctx.drawImage(canvas, 0, 0);

    const dataURL = temp.toDataURL("image/png");
    if (typeof onSave === "function") onSave(dataURL);
    if (typeof onClose === "function") onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">
            Customer Signature
          </h2>
          <p className="text-sm text-gray-600">
            Please ask the customer to sign below
          </p>
        </div>

        <div className="p-4">
          <div className="border border-gray-300 rounded-lg mb-4">
            <canvas
              ref={canvasRef}
              className="w-full h-40 cursor-crosshair"
              // pointer events (unified)
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={clearCanvas}
              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg font-medium transition-colors"
            >
              Clear
            </button>
            <button onClick={onClose} className="flex-1 btn-outline">
              Cancel
            </button>
            <button onClick={saveSignature} className="flex-1 btn-primary">
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
