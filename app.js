// Drawing & Animation App
class DrawingApp {
  constructor() {
    this.canvas = document.getElementById("drawingCanvas");
    this.ctx = this.canvas.getContext("2d", { willReadFrequently: true });
    this.cursorGuide = document.getElementById("cursorGuide");

    // State
    this.tool = "pen";
    this.color = "#000000";
    this.brushSize = 5;
    this.opacity = 1;
    this.isDrawing = false;
    this.lastX = 0;
    this.lastY = 0;

    // Layers system
    this.layers = [];
    this.currentLayerIndex = -1;
    this.layerCounter = 0;

    // Shape tool state
    this.shapeType = "rectangle";

    // Clipboard for selection
    this.clipboard = null;

    // Frames (animation)
    this.frames = [];
    this.currentFrameIndex = -1;
    this.frameCounter = 0;
    this.isPlaying = false;
    this.playbackSpeed = 10;
    this.animationId = null;

    // Onion skin
    this.onionSkinEnabled = true;
    this.onionSkinOpacity = 0.3;

    // History for undo/redo
    this.undoStack = [];
    this.redoStack = [];

    // Shape drawing state
    this.shapeStartX = 0;
    this.shapeStartY = 0;
    this.isDrawingShape = false;

    // Rectangle selection state
    this.selectionRect = null;
    this.isMovingSelection = false;

    // Set canvas size
    this.resizeCanvas();

    // Initialize
    this.initLayers();
    this.initFrames();
    this.setupEventListeners();
    this.updateFloatingBar(); // Initialize floating bar visibility
  }

  initLayers() {
    this.addLayer();
  }

  initFrames() {
    this.addFrame();
  }

  setupEventListeners() {
    // Canvas events
    this.canvas.addEventListener("pointerdown", (e) => this.startDrawing(e));
    this.canvas.addEventListener("pointermove", (e) => this.draw(e));
    this.canvas.addEventListener("pointerup", (e) => this.stopDrawing(e));
    this.canvas.addEventListener("pointerout", (e) => this.stopDrawing(e));
    // Canvas click to close selection
    this.canvas.addEventListener("click", (e) => {
      if (this.selectionRect) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const btnSize = 15;
        const btnX = Math.min(
          this.selectionRect.x,
          this.selectionRect.x + this.selectionRect.width
        );
        const btnY =
          Math.min(
            this.selectionRect.y,
            this.selectionRect.y + this.selectionRect.height
          ) - 10;
        if (
          x >= btnX - btnSize &&
          x <= btnX + btnSize &&
          y >= btnY - btnSize &&
          y <= btnY + btnSize
        ) {
          this.selectionRect = null;
          this.clipboard = null;
          this.render();
        }
      }
    });

    // Tool selection
    document.getElementById("toolSelect").addEventListener("change", (e) => {
      this.tool = e.target.value;
      const shapeTypeGroup = document.getElementById("shapeTypeGroup");
      if (this.tool === "shape") {
        shapeTypeGroup.style.display = "flex";
      } else {
        shapeTypeGroup.style.display = "none";
      }
      this.updateCursorGuide();
    });

    // Shape type selection
    if (document.getElementById("shapeType")) {
      document.getElementById("shapeType").addEventListener("change", (e) => {
        this.shapeType = e.target.value;
      });
    }

    // Color picker
    document.getElementById("colorPicker").addEventListener("change", (e) => {
      this.color = e.target.value;
    });

    // Brush size
    document.getElementById("brushSize").addEventListener("input", (e) => {
      this.brushSize = parseInt(e.target.value);
      document.getElementById("brushSizeDisplay").textContent = this.brushSize;
      this.updateCursorGuide();
    });

    // Opacity
    document.getElementById("opacity").addEventListener("input", (e) => {
      this.opacity = parseInt(e.target.value) / 100;
      document.getElementById("opacityDisplay").textContent = e.target.value;
    });

    // Brush size increment/decrement buttons
    document.getElementById("brushSizeDecBtn").addEventListener("click", () => {
      const input = document.getElementById("brushSize");
      const newVal = Math.max(1, parseInt(input.value) - 1);
      input.value = newVal;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    document.getElementById("brushSizeIncBtn").addEventListener("click", () => {
      const input = document.getElementById("brushSize");
      const newVal = Math.min(100, parseInt(input.value) + 1);
      input.value = newVal;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });

    // Opacity increment/decrement buttons
    document.getElementById("opacityDecBtn").addEventListener("click", () => {
      const input = document.getElementById("opacity");
      const newVal = Math.max(0, parseInt(input.value) - 1);
      input.value = newVal;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    document.getElementById("opacityIncBtn").addEventListener("click", () => {
      const input = document.getElementById("opacity");
      const newVal = Math.min(100, parseInt(input.value) + 1);
      input.value = newVal;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });

    // Undo/Redo
    document
      .getElementById("undoBtn")
      .addEventListener("click", () => this.undo());
    document
      .getElementById("redoBtn")
      .addEventListener("click", () => this.redo());

    // Clear canvas
    document
      .getElementById("clearBtn")
      .addEventListener("click", () => this.clearCanvas());

    // Download
    document
      .getElementById("downloadBtn")
      .addEventListener("click", () => this.showDownloadModal());

    // Toggle buttons
    document
      .getElementById("toggleTopBar")
      .addEventListener("click", () => this.toggleTopBar());
    document
      .getElementById("toggleRightBar")
      .addEventListener("click", () => this.toggleRightBar());
    document
      .getElementById("toggleFullscreen")
      .addEventListener("click", () => this.toggleFullscreen());

    // Floating toggle buttons
    document
      .getElementById("floatingToggleTop")
      .addEventListener("click", () => this.toggleTopBar());
    document
      .getElementById("floatingToggleSide")
      .addEventListener("click", () => this.toggleRightBar());
    document
      .getElementById("floatingToggleFullscreen")
      .addEventListener("click", () => this.toggleFullscreen());

    // Download modal
    document
      .getElementById("closeDownloadBtn")
      .addEventListener("click", () => this.closeDownloadModal());

    document
      .getElementById("downloadCurrentBtn")
      .addEventListener("click", () => this.downloadCurrentFrame());

    document
      .getElementById("downloadAllFramesBtn")
      .addEventListener("click", () => this.downloadAllFrames());

    document
      .getElementById("downloadGifBtn")
      .addEventListener("click", () => this.showGifFormatModal());

    // GIF format modal
    document
      .getElementById("closeGifFormatBtn")
      .addEventListener("click", () => this.closeGifFormatModal());

    document
      .getElementById("downloadGifTransparentBtn")
      .addEventListener("click", () => this.downloadAsGif(false));

    document
      .getElementById("downloadGifWhiteBtn")
      .addEventListener("click", () => this.downloadAsGif(true));

    document.getElementById("gifFormatModal").addEventListener("click", (e) => {
      if (e.target.id === "gifFormatModal") {
        this.closeGifFormatModal();
      }
    });

    document.getElementById("downloadModal").addEventListener("click", (e) => {
      if (e.target.id === "downloadModal") {
        this.closeDownloadModal();
      }
    });

    // Layer controls
    document
      .getElementById("addLayerBtn")
      .addEventListener("click", () => this.addLayer());

    // Help modal
    document
      .getElementById("helpBtn")
      .addEventListener("click", () => this.showHelp());
    document
      .getElementById("closeHelpBtn")
      .addEventListener("click", () => this.closeHelp());
    document.getElementById("helpModal").addEventListener("click", (e) => {
      if (e.target.id === "helpModal") this.closeHelp();
    });

    // Frame controls
    document
      .getElementById("addFrameBtn")
      .addEventListener("click", () => this.addFrame(false));
    document
      .getElementById("playBtn")
      .addEventListener("click", () => this.playAnimation());
    document
      .getElementById("stopBtn")
      .addEventListener("click", () => this.stopAnimation());

    // Animation speed
    document.getElementById("frameSpeed").addEventListener("input", (e) => {
      this.playbackSpeed = parseInt(e.target.value);
      document.getElementById("frameSpeedDisplay").textContent =
        this.playbackSpeed;
    });

    // Frame speed increment/decrement buttons
    document
      .getElementById("frameSpeedDecBtn")
      .addEventListener("click", () => {
        const input = document.getElementById("frameSpeed");
        const newVal = Math.max(1, parseInt(input.value) - 1);
        input.value = newVal;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    document
      .getElementById("frameSpeedIncBtn")
      .addEventListener("click", () => {
        const input = document.getElementById("frameSpeed");
        const newVal = Math.min(60, parseInt(input.value) + 1);
        input.value = newVal;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });

    // Onion skin controls
    document
      .getElementById("onionSkinToggle")
      .addEventListener("change", (e) => {
        this.onionSkinEnabled = e.target.checked;
        this.render();
      });

    document
      .getElementById("onionSkinOpacity")
      .addEventListener("input", (e) => {
        this.onionSkinOpacity = parseInt(e.target.value) / 100;
        document.getElementById("onionSkinOpacityDisplay").textContent =
          e.target.value;
        this.render();
      });

    // Onion skin opacity increment/decrement buttons
    document
      .getElementById("onionOpacityDecBtn")
      .addEventListener("click", () => {
        const input = document.getElementById("onionSkinOpacity");
        const newVal = Math.max(0, parseInt(input.value) - 1);
        input.value = newVal;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
    document
      .getElementById("onionOpacityIncBtn")
      .addEventListener("click", () => {
        const input = document.getElementById("onionSkinOpacity");
        const newVal = Math.min(100, parseInt(input.value) + 1);
        input.value = newVal;
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });

    // Keyboard shortcuts
    document.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "z" && !e.shiftKey) {
          e.preventDefault();
          this.undo();
        } else if ((e.key === "z" && e.shiftKey) || e.key === "y") {
          e.preventDefault();
          this.redo();
        } else if (e.key === "r") {
          // Ctrl+R = Rectangle
          e.preventDefault();
          document.getElementById("toolSelect").value = "shape";
          this.tool = "shape";
          this.shapeType = "rectangle";
          if (document.getElementById("shapeType")) {
            document.getElementById("shapeType").value = "rectangle";
          }
          document.getElementById("shapeTypeGroup").style.display = "flex";
        } else if (e.key === "c") {
          // Ctrl+C = Circle
          e.preventDefault();
          document.getElementById("toolSelect").value = "shape";
          this.tool = "shape";
          this.shapeType = "circle";
          if (document.getElementById("shapeType")) {
            document.getElementById("shapeType").value = "circle";
          }
          document.getElementById("shapeTypeGroup").style.display = "flex";
        } else if (e.key === "l") {
          // Ctrl+L = Line
          e.preventDefault();
          document.getElementById("toolSelect").value = "shape";
          this.tool = "shape";
          this.shapeType = "line";
          if (document.getElementById("shapeType")) {
            document.getElementById("shapeType").value = "line";
          }
          document.getElementById("shapeTypeGroup").style.display = "flex";
        }
        return; // Don't run tool shortcuts when Ctrl/Cmd is pressed
      } else if (e.key === "Escape") {
        // Escape = toggle fullscreen
        e.preventDefault();
        this.toggleFullscreen();
      }

      // Tool shortcuts (no modifiers)
      switch (e.key.toLowerCase()) {
        case "p":
          e.preventDefault();
          document.getElementById("toolSelect").value = "pen";
          this.tool = "pen";
          if (document.getElementById("shapeTypeGroup")) {
            document.getElementById("shapeTypeGroup").style.display = "none";
          }
          break;
        case "b":
          e.preventDefault();
          document.getElementById("toolSelect").value = "brush";
          this.tool = "brush";
          if (document.getElementById("shapeTypeGroup")) {
            document.getElementById("shapeTypeGroup").style.display = "none";
          }
          break;
        case "e":
          e.preventDefault();
          document.getElementById("toolSelect").value = "eraser";
          this.tool = "eraser";
          if (document.getElementById("shapeTypeGroup")) {
            document.getElementById("shapeTypeGroup").style.display = "none";
          }
          break;
        case "f":
          e.preventDefault();
          document.getElementById("toolSelect").value = "bucket";
          this.tool = "bucket";
          if (document.getElementById("shapeTypeGroup")) {
            document.getElementById("shapeTypeGroup").style.display = "none";
          }
          break;
        case "c":
          e.preventDefault();
          document.getElementById("toolSelect").value = "select";
          this.tool = "select";
          if (document.getElementById("shapeTypeGroup")) {
            document.getElementById("shapeTypeGroup").style.display = "none";
          }
          break;
        case "s":
          e.preventDefault();
          document.getElementById("toolSelect").value = "shape";
          this.tool = "shape";
          this.shapeType = "rectangle";
          if (document.getElementById("shapeType")) {
            document.getElementById("shapeType").value = "rectangle";
          }
          document.getElementById("shapeTypeGroup").style.display = "flex";
          break;
        case " ":
          // Space = play/pause animation
          e.preventDefault();
          if (this.isPlaying) {
            this.stopAnimation();
          } else {
            this.playAnimation();
          }
          break;
        case "t":
          // T = toggle top bar
          e.preventDefault();
          this.toggleTopBar();
          break;
        case "r":
          // R = toggle right sidebar
          e.preventDefault();
          this.toggleRightBar();
          break;
      }
    });

    // Canvas resize on window resize
    window.addEventListener("resize", () => this.resizeCanvas());

    // Mouse move for cursor guide and close button detection
    this.canvas.addEventListener("mousemove", (e) => {
      this.updateCursorGuidePosition(e);

      // Check if hovering over close button
      if (this.selectionRect) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const btnSize = 15;
        const btnX = Math.min(
          this.selectionRect.x,
          this.selectionRect.x + this.selectionRect.width
        );
        const btnY =
          Math.min(
            this.selectionRect.y,
            this.selectionRect.y + this.selectionRect.height
          ) - 10;
        this.showSelectionCloseBtn =
          x >= btnX - btnSize &&
          x <= btnX + btnSize &&
          y >= btnY - btnSize &&
          y <= btnY + btnSize;
        this.canvas.style.cursor = this.showSelectionCloseBtn
          ? "pointer"
          : "crosshair";
      } else {
        this.canvas.style.cursor = "crosshair";
      }
    });
    this.canvas.addEventListener("mouseleave", () => {
      this.cursorGuide.style.display = "none";
    });
    this.canvas.addEventListener("mouseenter", () => {
      this.cursorGuide.style.display = "block";
    });
  }

  resizeCanvas() {
    const container = this.canvas.parentElement;
    this.canvas.width = container.clientWidth;
    this.canvas.height = container.clientHeight;
    this.canvas.style.width = "100%";
    this.canvas.style.height = "100%";

    // Resize all existing layers
    this.layers.forEach((layer) => {
      layer.canvas.width = container.clientWidth;
      layer.canvas.height = container.clientHeight;
    });

    this.render();
  }

  // Drawing functions
  startDrawing(e) {
    const rect = this.canvas.getBoundingClientRect();
    this.lastX = e.clientX - rect.left;
    this.lastY = e.clientY - rect.top;
    this.isDrawing = true;

    this.saveState();

    if (this.tool === "bucket") {
      this.bucketFill(this.lastX, this.lastY);
      this.isDrawing = false;
    } else if (this.tool === "select") {
      // Rectangle select
      if (
        this.selectionRect &&
        this.isPointInRect(this.lastX, this.lastY, this.selectionRect)
      ) {
        this.isMovingSelection = true;
      } else {
        this.selectionRect = {
          x: this.lastX,
          y: this.lastY,
          width: 0,
          height: 0,
        };
        this.isDrawingShape = true;
      }
    } else if (this.tool === "shape") {
      // Shape tool - store start position
      this.shapeStartX = this.lastX;
      this.shapeStartY = this.lastY;
      this.isDrawingShape = true;
    }
  }

  draw(e) {
    if (!this.isDrawing) return;

    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const pressure = e.pressure || 1;

    const layer = this.getCurrentLayer();
    if (!layer) return;

    const layerCtx = layer.canvas.getContext("2d");
    layerCtx.globalAlpha = this.opacity;

    switch (this.tool) {
      case "pen":
        this.drawLine(
          layerCtx,
          this.lastX,
          this.lastY,
          x,
          y,
          this.brushSize * pressure
        );
        break;
      case "brush":
        this.drawBrush(
          layerCtx,
          this.lastX,
          this.lastY,
          x,
          y,
          this.brushSize * pressure
        );
        break;
      case "eraser":
        this.erase(
          layerCtx,
          this.lastX,
          this.lastY,
          x,
          y,
          this.brushSize * pressure
        );
        break;
      case "shape":
        // Shape preview while dragging
        break;
      case "select":
        if (this.isMovingSelection && this.selectionRect) {
          this.selectionRect.x += x - this.lastX;
          this.selectionRect.y += y - this.lastY;
        } else if (this.isDrawingShape) {
          this.selectionRect.width = x - this.selectionRect.x;
          this.selectionRect.height = y - this.selectionRect.y;
        }
        break;
    }

    this.lastX = x;
    this.lastY = y;

    this.render();
  }

  stopDrawing() {
    this.isDrawing = false;
    if (this.isDrawingShape && this.tool === "shape") {
      // Finalize shape drawing
      const layer = this.getCurrentLayer();
      if (layer) {
        const layerCtx = layer.canvas.getContext("2d");
        layerCtx.globalAlpha = this.opacity;
        this.drawShape(layerCtx);
      }
    }

    if (
      this.isMovingSelection &&
      this.tool === "select" &&
      this.selectionRect &&
      this.clipboard
    ) {
      // Apply clipboard to new position
      const layer = this.getCurrentLayer();
      if (layer) {
        const layerCtx = layer.canvas.getContext("2d");
        const x = Math.min(
          this.selectionRect.x,
          this.selectionRect.x + this.selectionRect.width
        );
        const y = Math.min(
          this.selectionRect.y,
          this.selectionRect.y + this.selectionRect.height
        );
        layerCtx.drawImage(this.clipboard, x, y);
      }
    } else if (
      !this.isMovingSelection &&
      this.isDrawingShape &&
      this.tool === "select" &&
      this.selectionRect
    ) {
      // Copy selection to clipboard
      const layer = this.getCurrentLayer();
      if (layer) {
        const width = Math.abs(this.selectionRect.width);
        const height = Math.abs(this.selectionRect.height);

        if (width > 0 && height > 0) {
          const x = Math.min(
            this.selectionRect.x,
            this.selectionRect.x + this.selectionRect.width
          );
          const y = Math.min(
            this.selectionRect.y,
            this.selectionRect.y + this.selectionRect.height
          );

          const clipCanvas = document.createElement("canvas");
          clipCanvas.width = width;
          clipCanvas.height = height;
          const clipCtx = clipCanvas.getContext("2d");
          clipCtx.drawImage(layer.canvas, -x, -y);
          this.clipboard = clipCanvas;
        }
      }
    }

    this.isDrawingShape = false;
    this.isMovingSelection = false;
  }

  drawLine(ctx, x1, y1, x2, y2, size) {
    ctx.strokeStyle = this.color;
    ctx.lineWidth = size;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  drawBrush(ctx, x1, y1, x2, y2, size) {
    // Soft brush with feathered edges and gradient opacity
    const dx = x2 - x1;
    const dy = y2 - y1;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const steps = Math.ceil(distance) || 1;

    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      const px = x1 + dx * t;
      const py = y1 + dy * t;

      // Create gradient for soft edges
      const gradient = ctx.createRadialGradient(px, py, 0, px, py, size / 2);
      gradient.addColorStop(0, this.color + "80"); // Semi-transparent center
      gradient.addColorStop(1, this.color + "00"); // Transparent edges

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(px, py, size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  erase(ctx, x1, y1, x2, y2, size) {
    // Draw multiple erase points for smooth erasing
    const dx = x2 - x1;
    const dy = y2 - y1;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const steps = Math.ceil(distance);

    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      const px = x1 + dx * t;
      const py = y1 + dy * t;
      ctx.clearRect(px - size / 2, py - size / 2, size, size);
    }
  }

  drawRectangle(ctx, x1, y1, x2, y2) {
    const x = Math.min(x1, x2);
    const y = Math.min(y1, y2);
    const width = Math.abs(x2 - x1);
    const height = Math.abs(y2 - y1);

    ctx.fillStyle = this.color;
    ctx.fillRect(x, y, width, height);
  }

  drawShape(ctx) {
    // Draw the finalized shape based on shape type
    const endX = this.lastX;
    const endY = this.lastY;

    switch (this.shapeType) {
      case "rectangle":
        this.drawRectangle(ctx, this.shapeStartX, this.shapeStartY, endX, endY);
        break;
      case "circle":
        this.drawCircle(ctx, this.shapeStartX, this.shapeStartY, endX, endY);
        break;
      case "line":
        this.drawLine(
          ctx,
          this.shapeStartX,
          this.shapeStartY,
          endX,
          endY,
          this.brushSize
        );
        break;
    }
  }

  drawCircle(ctx, x1, y1, x2, y2) {
    const radius = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(x1, y1, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  isPointInRect(x, y, rect) {
    const minX = Math.min(rect.x, rect.x + rect.width);
    const maxX = Math.max(rect.x, rect.x + rect.width);
    const minY = Math.min(rect.y, rect.y + rect.height);
    const maxY = Math.max(rect.y, rect.y + rect.height);
    return x >= minX && x <= maxX && y >= minY && y <= maxY;
  }

  bucketFill(x, y) {
    const layer = this.getCurrentLayer();
    if (!layer) return;

    // Get context with optimized image data access
    const layerCtx = layer.canvas.getContext("2d", {
      willReadFrequently: true,
    });
    const imageData = layerCtx.getImageData(
      0,
      0,
      layer.canvas.width,
      layer.canvas.height
    );
    const data = imageData.data;
    const width = layer.canvas.width;
    const height = layer.canvas.height;

    // Get the color to replace
    x = Math.floor(x);
    y = Math.floor(y);

    if (x < 0 || x >= width || y < 0 || y >= height) return;

    const pixelIndex = (y * width + x) * 4;
    const targetR = data[pixelIndex];
    const targetG = data[pixelIndex + 1];
    const targetB = data[pixelIndex + 2];
    const targetA = data[pixelIndex + 3];

    // Convert fill color to RGB
    const fillColor = this.hexToRgb(this.color);
    const fillR = fillColor.r;
    const fillG = fillColor.g;
    const fillB = fillColor.b;
    const fillA = Math.floor(this.opacity * 255);

    // Early exit if clicking on same color (within tolerance)
    if (
      this.colorsMatchPixels(
        targetR,
        targetG,
        targetB,
        targetA,
        fillR,
        fillG,
        fillB,
        fillA
      )
    ) {
      return;
    }

    // Flood fill using stack-based algorithm for better performance
    const stack = [[x, y]];
    const visited = new Uint8Array(width * height);

    while (stack.length > 0) {
      const [px, py] = stack.pop();
      const visitIdx = py * width + px;

      if (visited[visitIdx]) continue;
      visited[visitIdx] = 1;

      const idx = visitIdx * 4;

      // Check if pixel matches target color
      if (
        !this.colorsMatchPixels(
          data[idx],
          data[idx + 1],
          data[idx + 2],
          data[idx + 3],
          targetR,
          targetG,
          targetB,
          targetA
        )
      )
        continue;

      // Fill pixel
      data[idx] = fillR;
      data[idx + 1] = fillG;
      data[idx + 2] = fillB;
      data[idx + 3] = fillA;

      // Add adjacent pixels to stack
      if (px + 1 < width) stack.push([px + 1, py]);
      if (px - 1 >= 0) stack.push([px - 1, py]);
      if (py + 1 < height) stack.push([px, py + 1]);
      if (py - 1 >= 0) stack.push([px, py - 1]);
    }

    layerCtx.putImageData(imageData, 0, 0);
    this.render();
  }

  hexToRgb(hex) {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 0, g: 0, b: 0 };
  }

  colorsMatchPixels(r1, g1, b1, a1, r2, g2, b2, a2, tolerance = 10) {
    return (
      Math.abs(r1 - r2) < tolerance &&
      Math.abs(g1 - g2) < tolerance &&
      Math.abs(b1 - b2) < tolerance &&
      Math.abs(a1 - a2) < tolerance
    );
  }

  showHelp() {
    document.getElementById("helpModal").style.display = "flex";
  }

  closeHelp() {
    document.getElementById("helpModal").style.display = "none";
  }

  // Layer management
  addLayer() {
    const layer = {
      id: this.layerCounter++,
      name: `Layer ${this.layerCounter}`,
      canvas: document.createElement("canvas"),
      visible: true,
    };

    // Set canvas to match display dimensions
    const container = this.canvas.parentElement;
    layer.canvas.width = container.clientWidth;
    layer.canvas.height = container.clientHeight;

    this.layers.push(layer);
    this.currentLayerIndex = this.layers.length - 1;

    this.updateLayersList();
    this.render();
  }

  deleteLayer(index) {
    if (this.layers.length === 1) {
      alert("Cannot delete the last layer");
      return;
    }

    this.layers.splice(index, 1);
    this.currentLayerIndex = Math.min(
      this.currentLayerIndex,
      this.layers.length - 1
    );
    this.updateLayersList();
    this.render();
  }

  duplicateLayer(index) {
    const layer = this.layers[index];
    const newLayer = {
      id: this.layerCounter++,
      name: `${layer.name} copy`,
      canvas: document.createElement("canvas"),
      visible: layer.visible,
    };

    newLayer.canvas.width = layer.canvas.width;
    newLayer.canvas.height = layer.canvas.height;
    const newCtx = newLayer.canvas.getContext("2d");
    newCtx.drawImage(layer.canvas, 0, 0);

    this.layers.splice(index + 1, 0, newLayer);
    this.currentLayerIndex = index + 1;
    this.updateLayersList();
    this.render();
  }

  toggleLayerVisibility(index) {
    if (this.layers[index]) {
      this.layers[index].visible = !this.layers[index].visible;
      this.updateLayersList();
      this.render();
    }
  }

  updateLayersList() {
    const layersList = document.getElementById("layersList");
    layersList.innerHTML = "";

    this.layers.forEach((layer, index) => {
      const layerItem = document.createElement("div");
      layerItem.className =
        "layer-item" + (this.currentLayerIndex === index ? " active" : "");

      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = layer.visible !== false;
      checkbox.title = "Toggle visibility";
      checkbox.addEventListener("click", (e) => {
        e.stopPropagation();
        this.toggleLayerVisibility(index);
      });

      const layerName = document.createElement("div");
      layerName.className = "layer-name";
      layerName.textContent = layer.name;

      const layerActions = document.createElement("div");
      layerActions.className = "layer-actions";

      const dupBtn = document.createElement("button");
      dupBtn.title = "Duplicate";
      dupBtn.textContent = "📋";
      dupBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.duplicateLayer(index);
      });

      const delBtn = document.createElement("button");
      delBtn.title = "Delete";
      delBtn.textContent = "🗑";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.deleteLayer(index);
      });

      layerActions.appendChild(dupBtn);
      layerActions.appendChild(delBtn);

      layerItem.appendChild(checkbox);
      layerItem.appendChild(layerName);
      layerItem.appendChild(layerActions);

      layerItem.addEventListener("click", () => {
        this.currentLayerIndex = index;
        this.updateLayersList();
        this.render();
      });

      layersList.appendChild(layerItem);
    });
  }

  getCurrentLayer() {
    return this.layers[this.currentLayerIndex];
  }

  // Frame management
  addFrame(copyCurrentFrame = false) {
    // First, save the current frame's state
    if (
      this.currentFrameIndex >= 0 &&
      this.currentFrameIndex < this.frames.length
    ) {
      const currentFrame = this.frames[this.currentFrameIndex];
      currentFrame.layers = this.layers.map((layer) => {
        const newCanvas = document.createElement("canvas");
        newCanvas.width = layer.canvas.width;
        newCanvas.height = layer.canvas.height;
        const ctx = newCanvas.getContext("2d");
        ctx.drawImage(layer.canvas, 0, 0);
        return {
          id: layer.id,
          name: layer.name,
          canvas: newCanvas,
        };
      });
    }

    // Create new blank frame
    const frame = {
      id: this.frameCounter++,
      number: this.frameCounter,
      layers: this.layers.map((layer) => {
        const newCanvas = document.createElement("canvas");
        newCanvas.width = layer.canvas.width;
        newCanvas.height = layer.canvas.height;
        const ctx = newCanvas.getContext("2d");
        // Only copy content if requested
        if (copyCurrentFrame) {
          ctx.drawImage(layer.canvas, 0, 0);
        }
        return {
          id: layer.id,
          canvas: newCanvas,
          name: layer.name,
        };
      }),
    };

    this.frames.push(frame);
    this.currentFrameIndex = this.frames.length - 1;

    // Update all existing frames to have the same layer structure
    this.syncFrameLayers();

    // Now load the new frame (will copy content to this.layers)
    const newFrame = this.frames[this.currentFrameIndex];
    this.layers = newFrame.layers.map((frameLayer) => {
      const newCanvas = document.createElement("canvas");
      newCanvas.width = frameLayer.canvas.width;
      newCanvas.height = frameLayer.canvas.height;
      const ctx = newCanvas.getContext("2d");
      ctx.drawImage(frameLayer.canvas, 0, 0);
      return {
        id: frameLayer.id,
        name: frameLayer.name,
        canvas: newCanvas,
        visible: true,
      };
    });

    this.updateFramesList();
    this.updateLayersList();
    this.render();
  }

  syncFrameLayers() {
    // Ensure all frames have the same layers (structure only, not content)
    if (this.frames.length <= 1) return;

    const baseFrame = this.frames[0];
    for (let i = 1; i < this.frames.length; i++) {
      const frame = this.frames[i];

      // Add missing layers (blank canvases)
      baseFrame.layers.forEach((baseLayer) => {
        if (!frame.layers.find((l) => l.id === baseLayer.id)) {
          const newCanvas = document.createElement("canvas");
          newCanvas.width = baseLayer.canvas.width;
          newCanvas.height = baseLayer.canvas.height;
          frame.layers.push({
            id: baseLayer.id,
            canvas: newCanvas,
            name: baseLayer.name,
          });
        }
      });

      // Remove extra layers that don't exist in base frame
      frame.layers = frame.layers.filter((layer) =>
        baseFrame.layers.find((l) => l.id === layer.id)
      );
    }
  }

  deleteFrame(index) {
    if (this.frames.length === 1) {
      alert("Cannot delete the last frame");
      return;
    }

    this.frames.splice(index, 1);
    this.currentFrameIndex = Math.min(
      this.currentFrameIndex,
      this.frames.length - 1
    );
    this.loadFrame(this.currentFrameIndex);
    this.updateFramesList();
  }

  loadFrame(index) {
    // Save current frame state before switching
    if (
      this.currentFrameIndex >= 0 &&
      this.currentFrameIndex < this.frames.length
    ) {
      const currentFrame = this.frames[this.currentFrameIndex];
      currentFrame.layers = this.layers.map((layer) => {
        const newCanvas = document.createElement("canvas");
        newCanvas.width = layer.canvas.width;
        newCanvas.height = layer.canvas.height;
        const ctx = newCanvas.getContext("2d");
        ctx.drawImage(layer.canvas, 0, 0);
        return {
          id: layer.id,
          name: layer.name,
          canvas: newCanvas,
        };
      });
    }

    const frame = this.frames[index];
    this.currentFrameIndex = index;

    // Load frame layers - create new canvas references
    this.layers = frame.layers.map((frameLayer) => {
      const newCanvas = document.createElement("canvas");
      newCanvas.width = frameLayer.canvas.width;
      newCanvas.height = frameLayer.canvas.height;
      const ctx = newCanvas.getContext("2d");
      ctx.drawImage(frameLayer.canvas, 0, 0);
      return {
        id: frameLayer.id,
        name: frameLayer.name,
        canvas: newCanvas,
        visible: true,
      };
    });

    this.updateLayersList();
    this.updateFramesList();
    this.render();
  }

  updateFramesList() {
    const framesList = document.getElementById("framesList");
    framesList.innerHTML = "";

    this.frames.forEach((frame, index) => {
      const frameItem = document.createElement("div");
      frameItem.className =
        "frame-item" + (this.currentFrameIndex === index ? " active" : "");

      const frameNumber = document.createElement("div");
      frameNumber.className = "frame-number";
      frameNumber.textContent = frame.number;

      const frameActions = document.createElement("div");
      frameActions.className = "frame-actions";

      // Move up button
      const upBtn = document.createElement("button");
      upBtn.title = "Move up";
      upBtn.textContent = "↑";
      upBtn.style.display = index > 0 ? "inline-block" : "none";
      upBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.moveFrame(index, -1);
      });

      // Move down button
      const downBtn = document.createElement("button");
      downBtn.title = "Move down";
      downBtn.textContent = "↓";
      downBtn.style.display =
        index < this.frames.length - 1 ? "inline-block" : "none";
      downBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.moveFrame(index, 1);
      });

      // Delete button
      const delBtn = document.createElement("button");
      delBtn.title = "Delete";
      delBtn.textContent = "🗑";
      delBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.deleteFrame(index);
      });

      frameActions.appendChild(upBtn);
      frameActions.appendChild(downBtn);
      frameActions.appendChild(delBtn);
      frameItem.appendChild(frameNumber);
      frameItem.appendChild(frameActions);

      frameItem.addEventListener("click", () => {
        this.loadFrame(index);
      });

      framesList.appendChild(frameItem);
    });
  }

  moveFrame(fromIndex, direction) {
    const toIndex = fromIndex + direction;
    if (toIndex < 0 || toIndex >= this.frames.length) return;

    // Swap frames
    [this.frames[fromIndex], this.frames[toIndex]] = [
      this.frames[toIndex],
      this.frames[fromIndex],
    ];

    // Update current frame index if it moved
    if (this.currentFrameIndex === fromIndex) {
      this.currentFrameIndex = toIndex;
    } else if (this.currentFrameIndex === toIndex) {
      this.currentFrameIndex = fromIndex;
    }

    this.updateFramesList();
    this.render();
  }

  // Animation
  playAnimation() {
    if (this.isPlaying) return;
    this.isPlaying = true;

    let frameIndex = 0;
    const animate = () => {
      this.loadFrame(frameIndex);
      frameIndex = (frameIndex + 1) % this.frames.length;
      const delay = 1000 / this.playbackSpeed;
      this.animationId = setTimeout(animate, delay);
    };

    animate();
  }

  stopAnimation() {
    this.isPlaying = false;
    clearTimeout(this.animationId);
    this.loadFrame(this.currentFrameIndex);
  }

  // Rendering
  render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.globalAlpha = 1;

    if (!this.layers) return;

    // Draw onion skin - previous frame
    if (this.onionSkinEnabled && this.currentFrameIndex > 0) {
      const prevFrame = this.frames[this.currentFrameIndex - 1];
      if (prevFrame) {
        prevFrame.layers.forEach((layer) => {
          this.ctx.globalAlpha = this.onionSkinOpacity;
          this.ctx.drawImage(layer.canvas, 0, 0);
        });
      }
    }

    // Draw onion skin - next frame
    if (
      this.onionSkinEnabled &&
      this.currentFrameIndex < this.frames.length - 1
    ) {
      const nextFrame = this.frames[this.currentFrameIndex + 1];
      if (nextFrame) {
        nextFrame.layers.forEach((layer) => {
          this.ctx.globalAlpha = this.onionSkinOpacity * 0.5;
          this.ctx.drawImage(layer.canvas, 0, 0);
        });
      }
    }

    // Draw current frame layers
    this.ctx.globalAlpha = 1;
    this.ctx.globalCompositeOperation = "source-over";
    this.layers.forEach((layer, index) => {
      if (layer.visible) {
        this.ctx.globalAlpha = 1;
        this.ctx.drawImage(layer.canvas, 0, 0);
      }
    });

    // Draw shape preview while drawing
    if (this.isDrawingShape && this.tool === "shape") {
      this.ctx.globalAlpha = 0.5;
      this.ctx.fillStyle = this.color;
      this.ctx.strokeStyle = this.color;
      this.ctx.lineWidth = this.brushSize;

      switch (this.shapeType) {
        case "rectangle":
          const rectX = Math.min(this.shapeStartX, this.lastX);
          const rectY = Math.min(this.shapeStartY, this.lastY);
          const rectW = Math.abs(this.lastX - this.shapeStartX);
          const rectH = Math.abs(this.lastY - this.shapeStartY);
          this.ctx.fillRect(rectX, rectY, rectW, rectH);
          break;
        case "circle":
          const radius = Math.sqrt(
            Math.pow(this.lastX - this.shapeStartX, 2) +
              Math.pow(this.lastY - this.shapeStartY, 2)
          );
          this.ctx.beginPath();
          this.ctx.arc(
            this.shapeStartX,
            this.shapeStartY,
            radius,
            0,
            Math.PI * 2
          );
          this.ctx.fill();
          break;
        case "line":
          this.ctx.beginPath();
          this.ctx.moveTo(this.shapeStartX, this.shapeStartY);
          this.ctx.lineTo(this.lastX, this.lastY);
          this.ctx.stroke();
          break;
      }
      this.ctx.globalAlpha = 1;
    }

    // Draw selection rectangle if exists with close button
    if (this.selectionRect) {
      this.ctx.strokeStyle = "#00FFFF";
      this.ctx.lineWidth = 2;
      this.ctx.setLineDash([5, 5]);
      const x = Math.min(
        this.selectionRect.x,
        this.selectionRect.x + this.selectionRect.width
      );
      const y = Math.min(
        this.selectionRect.y,
        this.selectionRect.y + this.selectionRect.height
      );
      const width = Math.abs(this.selectionRect.width);
      const height = Math.abs(this.selectionRect.height);
      this.ctx.strokeRect(x, y, width, height);
      this.ctx.setLineDash([]);

      // Draw close button
      const btnSize = 15;
      const btnX = x;
      const btnY = y - 10;
      this.ctx.fillStyle = this.showSelectionCloseBtn ? "#FF6666" : "#FF0000";
      this.ctx.fillRect(
        btnX - btnSize,
        btnY - btnSize,
        btnSize * 2,
        btnSize * 2
      );
      this.ctx.strokeStyle = "#FFFFFF";
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(
        btnX - btnSize,
        btnY - btnSize,
        btnSize * 2,
        btnSize * 2
      );

      // Draw X
      this.ctx.strokeStyle = "#FFFFFF";
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(btnX - 5, btnY - 5);
      this.ctx.lineTo(btnX + 5, btnY + 5);
      this.ctx.moveTo(btnX + 5, btnY - 5);
      this.ctx.lineTo(btnX - 5, btnY + 5);
      this.ctx.stroke();
    }
  }

  // History
  saveState() {
    // Save current state to undo stack
    const state = this.layers.map((layer) => {
      const canvas = document.createElement("canvas");
      canvas.width = layer.canvas.width;
      canvas.height = layer.canvas.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(layer.canvas, 0, 0);
      return canvas;
    });

    this.undoStack.push(state);
    this.redoStack = [];

    // Limit undo history to 50 states
    if (this.undoStack.length > 50) {
      this.undoStack.shift();
    }
  }

  undo() {
    if (this.undoStack.length === 0) return;

    const currentState = this.layers.map((layer) => {
      const canvas = document.createElement("canvas");
      canvas.width = layer.canvas.width;
      canvas.height = layer.canvas.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(layer.canvas, 0, 0);
      return canvas;
    });

    this.redoStack.push(currentState);

    const previousState = this.undoStack.pop();
    this.layers = previousState.map((canvas, index) => ({
      ...this.layers[index],
      canvas: canvas,
    }));

    this.render();
  }

  redo() {
    if (this.redoStack.length === 0) return;

    const currentState = this.layers.map((layer) => {
      const canvas = document.createElement("canvas");
      canvas.width = layer.canvas.width;
      canvas.height = layer.canvas.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(layer.canvas, 0, 0);
      return canvas;
    });

    this.undoStack.push(currentState);

    const nextState = this.redoStack.pop();
    this.layers = nextState.map((canvas, index) => ({
      ...this.layers[index],
      canvas: canvas,
    }));

    this.render();
  }

  clearCanvas() {
    if (confirm("Clear the entire canvas? This cannot be undone.")) {
      this.layers.forEach((layer) => {
        const ctx = layer.canvas.getContext("2d");
        ctx.clearRect(0, 0, layer.canvas.width, layer.canvas.height);
      });
      this.render();
    }
  }

  showDownloadModal() {
    document.getElementById("downloadModal").style.display = "flex";
  }

  closeDownloadModal() {
    document.getElementById("downloadModal").style.display = "none";
  }

  showGifFormatModal() {
    document.getElementById("gifFormatModal").style.display = "flex";
  }

  closeGifFormatModal() {
    document.getElementById("gifFormatModal").style.display = "none";
  }

  downloadCurrentFrame() {
    this.closeDownloadModal();
    const exportLayers = document.getElementById("exportLayersToggle")?.checked;

    if (exportLayers) {
      // Check if we need to load JSZip library
      if (typeof JSZip === "undefined") {
        const script = document.createElement("script");
        script.src =
          "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
        script.onload = () => this.downloadCurrentFrame(); // Retry after loading
        script.onerror = () => {
          alert(
            "Failed to load ZIP library. Downloading current frame as PNG instead."
          );
          // Fallback: download as plain PNG
          const link = document.createElement("a");
          link.href = this.canvas.toDataURL("image/png");
          link.download = `frame-${
            this.frames[this.currentFrameIndex]?.number || 1
          }-${Date.now()}.png`;
          link.click();
        };
        document.head.appendChild(script);
        return;
      }

      // Export current frame layers as ZIP with combined PNG
      const zip = new JSZip();
      const layersFolder = zip.folder("layers");

      // Combined image
      const combined = this.canvas.toDataURL("image/png");
      const combinedBase64 = combined.split(",")[1];
      zip.file(
        `frame-${this.frames[this.currentFrameIndex]?.number || 1}.png`,
        combinedBase64,
        { base64: true }
      );

      // Per-layer images
      this.layers.forEach((layer, idx) => {
        const dataUrl = layer.canvas.toDataURL("image/png");
        const base64 = dataUrl.split(",")[1];
        const safeName = layer.name
          ? layer.name.replace(/[^a-z0-9_-]+/gi, "-")
          : `layer-${idx + 1}`;
        layersFolder.file(`layer-${idx + 1}-${safeName}.png`, base64, {
          base64: true,
        });
      });

      zip.generateAsync({ type: "blob" }).then((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `frame-${
          this.frames[this.currentFrameIndex]?.number || 1
        }-${Date.now()}.zip`;
        link.click();
        URL.revokeObjectURL(url);
      });
      return;
    }
    const link = document.createElement("a");
    link.href = this.canvas.toDataURL("image/png");
    link.download = `frame-${
      this.frames[this.currentFrameIndex]?.number || 1
    }-${Date.now()}.png`;
    link.click();
  }

  downloadAllFrames() {
    this.closeDownloadModal();

    if (this.frames.length === 0) {
      alert("No frames to download!");
      return;
    }

    const exportLayers = document.getElementById("exportLayersToggle")?.checked;

    // Check if we need to load zip library
    if (typeof JSZip === "undefined") {
      // Load JSZip library dynamically
      const script = document.createElement("script");
      script.src =
        "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
      script.onload = () => this.createFramesZip(exportLayers);
      document.head.appendChild(script);
    } else {
      this.createFramesZip(exportLayers);
    }
  }

  createFramesZip(exportLayers = false) {
    const zip = new JSZip();
    const frameFolder = zip.folder("frames");

    // Create a temporary canvas to render each frame
    const tempCanvas = document.createElement("canvas");
    tempCanvas.width = this.canvas.width;
    tempCanvas.height = this.canvas.height;
    const tempCtx = tempCanvas.getContext("2d", { willReadFrequently: true });

    // Save current frame state
    const savedFrameIndex = this.currentFrameIndex;
    this.saveCurrentFrameLayers();

    // Process each frame without changing currentFrameIndex
    for (let index = 0; index < this.frames.length; index++) {
      const frame = this.frames[index];

      // Clear temp canvas (transparent background)
      tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);

      // Draw all layers from the frame (frame layers don't have visibility property)
      if (frame.layers && Array.isArray(frame.layers)) {
        frame.layers.forEach((layer) => {
          if (layer && layer.canvas) {
            tempCtx.drawImage(layer.canvas, 0, 0);
          }
        });
      }

      // Convert to data URL and add to zip with transparent PNG
      const dataUrl = tempCanvas.toDataURL("image/png");
      const base64Data = dataUrl.split(",")[1];
      frameFolder.file(`frame-${frame.number}.png`, base64Data, {
        base64: true,
      });

      // If exporting layers separately, add per-layer images
      if (exportLayers) {
        const layerFolder = frameFolder.folder(`frame-${frame.number}-layers`);
        frame.layers.forEach((layer, idx) => {
          if (layer && layer.canvas) {
            const layerDataUrl = layer.canvas.toDataURL("image/png");
            const layerBase64 = layerDataUrl.split(",")[1];
            const safeName = layer.name
              ? layer.name.replace(/[^a-z0-9_-]+/gi, "-")
              : `layer-${idx + 1}`;
            layerFolder.file(`layer-${idx + 1}-${safeName}.png`, layerBase64, {
              base64: true,
            });
          }
        });
      }
    }

    // Generate zip file
    zip
      .generateAsync({ type: "blob" })
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `animation-${Date.now()}.zip`;
        link.click();
        URL.revokeObjectURL(url);

        // Restore current frame by reloading it
        this.loadFrame(savedFrameIndex);
      })
      .catch((err) => {
        console.error("Error creating ZIP:", err);
        alert("Failed to create ZIP file. Check console for details.");
      });
  }

  downloadAsGif(useWhiteBackground = false) {
    this.closeGifFormatModal();

    if (this.frames.length === 0) {
      alert("No frames to download!");
      return;
    }

    // Check if we need to load gifshot library
    if (typeof gifshot === "undefined") {
      // Load gifshot library dynamically (doesn't require workers)
      const script = document.createElement("script");
      script.src =
        "https://cdn.jsdelivr.net/npm/gifshot@0.4.5/dist/gifshot.min.js";
      script.onload = () => this.createGifSimple(useWhiteBackground);
      script.onerror = () => {
        alert(
          "Failed to load GIF library. Please check your internet connection."
        );
      };
      document.head.appendChild(script);
    } else {
      this.createGifSimple(useWhiteBackground);
    }
  }

  createGifSimple(useWhiteBackground = false) {
    try {
      // Save current frame state to frame store
      this.saveCurrentFrameLayers();

      // Create a temporary canvas to render each frame
      const tempCanvas = document.createElement("canvas");
      tempCanvas.width = this.canvas.width;
      tempCanvas.height = this.canvas.height;
      const tempCtx = tempCanvas.getContext("2d", { willReadFrequently: true });

      // Collect all frames as image data
      const images = [];
      for (let index = 0; index < this.frames.length; index++) {
        const frame = this.frames[index];

        // Add white background if requested
        if (useWhiteBackground) {
          tempCtx.fillStyle = "#FFFFFF";
          tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        } else {
          // Clear temp canvas (transparent background)
          tempCtx.clearRect(0, 0, tempCanvas.width, tempCanvas.height);
        }

        // Draw all layers from the frame
        if (frame.layers && Array.isArray(frame.layers)) {
          frame.layers.forEach((layer) => {
            if (layer && layer.canvas) {
              tempCtx.drawImage(layer.canvas, 0, 0);
            }
          });
        }

        // Convert to image data
        images.push(tempCanvas.toDataURL("image/png"));
      }

      // Create GIF from images (respect playback speed)
      const delayMs = 1000 / this.playbackSpeed; // milliseconds per frame
      const intervalSeconds = Math.max(0.02, delayMs / 1000); // avoid too-small values
      gifshot.createGIF(
        {
          images: images,
          gifWidth: this.canvas.width,
          gifHeight: this.canvas.height,
          // gifshot interval is in seconds; use only interval to avoid conflicts
          interval: intervalSeconds,
          loop: true,
        },
        (obj) => {
          if (!obj.error) {
            const link = document.createElement("a");
            link.href = obj.image;
            link.download = `animation-${Date.now()}.gif`;
            link.click();
            console.log("GIF downloaded successfully");
          } else {
            console.error("Error creating GIF:", obj.error);
            alert("Error creating GIF: " + obj.error);
          }
        }
      );
    } catch (error) {
      console.error("GIF creation failed:", error);
      alert("Failed to create GIF: " + error.message);
    }
  }

  saveCurrentFrameLayers() {
    if (
      this.currentFrameIndex >= 0 &&
      this.currentFrameIndex < this.frames.length
    ) {
      const currentFrame = this.frames[this.currentFrameIndex];
      currentFrame.layers = this.layers.map((layer) => {
        const newCanvas = document.createElement("canvas");
        newCanvas.width = layer.canvas.width;
        newCanvas.height = layer.canvas.height;
        const ctx = newCanvas.getContext("2d");
        ctx.drawImage(layer.canvas, 0, 0);
        return {
          id: layer.id,
          name: layer.name,
          canvas: newCanvas,
        };
      });
    }
  }

  // Cursor guide
  updateCursorGuidePosition(e) {
    const rect = this.canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const size = this.brushSize * 2;
    this.cursorGuide.style.width = size + "px";
    this.cursorGuide.style.height = size + "px";
    this.cursorGuide.style.left = x - size / 2 + "px";
    this.cursorGuide.style.top = y - size / 2 + "px";
  }

  updateCursorGuide() {
    const size = this.brushSize * 2;
    this.cursorGuide.style.width = size + "px";
    this.cursorGuide.style.height = size + "px";
  }

  toggleTopBar() {
    const topBar = document.querySelector(".top-toolbar");
    const btn = document.getElementById("toggleTopBar");
    topBar.classList.toggle("hidden");
    btn.textContent = topBar.classList.contains("hidden") ? "▼" : "▲";
    btn.title = topBar.classList.contains("hidden")
      ? "Show top toolbar (T)"
      : "Hide top toolbar (T)";
  }

  toggleRightBar() {
    const rightBar = document.querySelector(".right-sidebar");
    const btn = document.getElementById("toggleRightBar");
    rightBar.classList.toggle("hidden");
    btn.textContent = rightBar.classList.contains("hidden") ? "◀" : "▶";
    btn.title = rightBar.classList.contains("hidden")
      ? "Show right sidebar (R)"
      : "Hide right sidebar (R)";
  }

  toggleFullscreen() {
    const topBar = document.querySelector(".top-toolbar");
    const rightBar = document.querySelector(".right-sidebar");
    const mainContent = document.querySelector(".main-content");
    const canvas = document.querySelector(".canvas-container");
    const btn = document.getElementById("toggleFullscreen");

    const isFullscreen = mainContent.classList.contains("fullscreen");

    if (isFullscreen) {
      // Exit fullscreen
      topBar.classList.remove("hidden");
      rightBar.classList.remove("hidden");
      mainContent.classList.remove("fullscreen");
      canvas.classList.remove("fullscreen");
      btn.textContent = "⛶";
      btn.title = "Full canvas (Esc)";
    } else {
      // Enter fullscreen
      topBar.classList.add("hidden");
      rightBar.classList.add("hidden");
      mainContent.classList.add("fullscreen");
      canvas.classList.add("fullscreen");
      btn.textContent = "✕";
      btn.title = "Exit fullscreen (Esc)";
    }
    this.render();
  }

  updateFloatingBar() {
    const topBar = document.querySelector(".top-toolbar");
    const rightBar = document.querySelector(".right-sidebar");
    const floatingBar = document.getElementById("floatingToggleBar");

    const topHidden = topBar.classList.contains("hidden");
    const rightHidden = rightBar.classList.contains("hidden");

    if (topHidden || rightHidden) {
      floatingBar.classList.remove("hidden");
    } else {
      floatingBar.classList.add("hidden");
    }
  }
}

// Initialize app when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  new DrawingApp();
});
