
// GIS Portfolio - JavaScript

console.log("Welcome to Ajin's GIS Portfolio!");


/* =================================
   LIVING TERRAIN - INTERACTIVE DEM
================================= */

(() => {
    const canvas = document.getElementById("terrain-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const container = document.getElementById("living-terrain");

    let width, height, dpr;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let animationFrame;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const columns = 65;
    const rows = 43;

    function resizeCanvas() {
        const rect = container.getBoundingClientRect();

        width = rect.width;
        height = rect.height;
        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function terrainHeight(x, y, time) {
        const mountain1 = Math.exp(
            -((x - 0.35) ** 2 / 0.045 +
              (y - 0.45) ** 2 / 0.12)
        );

        const mountain2 = Math.exp(
            -((x - 0.72) ** 2 / 0.07 +
              (y - 0.55) ** 2 / 0.08)
        );

        const mountain3 = Math.exp(
            -((x - 0.52) ** 2 / 0.035 +
              (y - 0.25) ** 2 / 0.06)
        );

        const waves =
            Math.sin(x * 13 + time) * 0.08 +
            Math.cos(y * 11 - time * 0.7) * 0.07;

        return (
            mountain1 * 0.75 +
            mountain2 * 0.55 +
            mountain3 * 0.4 +
            waves
        );
    }

    function project(x, y, z) {
        const tilt = 0.48;
        const perspective = 1.0 + z * 0.13;

        const px = (x - 0.5) * width * 1.25;
        const py = (y - 0.5) * height * 1.65;

        const rotatedX =
            px + targetX * (y - 0.5) * 55;

        const rotatedY =
            py * tilt + z * -height * 0.42 +
            targetY * (x - 0.5) * 30;

        return {
            x: width / 2 + rotatedX * perspective,
            y: height * 0.57 + rotatedY * perspective
        };
    }

    function drawTerrain(time) {
        ctx.clearRect(0, 0, width, height);

        const background = ctx.createRadialGradient(
            width * 0.5, height * 0.5, 10,
            width * 0.5, height * 0.5, width * 0.7
        );

        background.addColorStop(0, "#111d2b");
        background.addColorStop(1, "#080B12");

        ctx.fillStyle = background;
        ctx.fillRect(0, 0, width, height);

        const points = [];

        for (let j = 0; j <= rows; j++) {
            const row = [];

            for (let i = 0; i <= columns; i++) {
                const x = i / columns;
                const y = j / rows;

                const z = terrainHeight(
                    x, y, time
                );

                row.push(project(x, y, z));
            }

            points.push(row);
        }

        // Draw terrain mesh

        for (let j = 0; j <= rows; j++) {
            ctx.beginPath();

            for (let i = 0; i <= columns; i++) {
                const p = points[j][i];

                if (i === 0) {
                    ctx.moveTo(p.x, p.y);
                } else {
                    ctx.lineTo(p.x, p.y);
                }
            }

            ctx.strokeStyle = "rgba(23, 107, 255, 0.42)";
            ctx.lineWidth = 0.7;
            ctx.stroke();
        }

        for (let i = 0; i <= columns; i++) {
            ctx.beginPath();

            for (let j = 0; j <= rows; j++) {
                const p = points[j][i];

                if (j === 0) {
                    ctx.moveTo(p.x, p.y);
                } else {
                    ctx.lineTo(p.x, p.y);
                }
            }

            ctx.strokeStyle = "rgba(183, 243, 74, 0.38)";
            ctx.lineWidth = 0.65;
            ctx.stroke();
        }

        // Draw glowing elevation points

        for (let j = 2; j < rows; j += 5) {
            for (let i = 2; i < columns; i += 6) {
                const p = points[j][i];

                ctx.beginPath();
                ctx.arc(p.x, p.y, 1.5, 0, Math.PI * 2);
                ctx.fillStyle = "#B7F34A";
                ctx.shadowColor = "#B7F34A";
                ctx.shadowBlur = 7;
                ctx.fill();
                ctx.shadowBlur = 0;
            }
        }
    }

    function animate(timestamp) {
        targetX += (mouseX - targetX) * 0.035;
        targetY += (mouseY - targetY) * 0.035;

        const time = reducedMotion ? 0 : timestamp * 0.00025;

        drawTerrain(time);

        if (!reducedMotion) {
            animationFrame = requestAnimationFrame(animate);
        }
    }

    container.addEventListener("pointermove", (event) => {
        const rect = container.getBoundingClientRect();

        mouseX = ((event.clientX - rect.left) / rect.width - 0.5);
        mouseY = ((event.clientY - rect.top) / rect.height - 0.5);
    });

    container.addEventListener("pointerleave", () => {
        mouseX = 0;
        mouseY = 0;
    });

    window.addEventListener("resize", () => {
        resizeCanvas();
        if (reducedMotion) drawTerrain(0);
    });

    resizeCanvas();
    animationFrame = requestAnimationFrame(animate);
})();



/* =================================
   GIS TRANSFORMATION ANIMATION
================================= */

(() => {
    const canvas = document.getElementById("gis-transform-canvas");
    const container = document.getElementById("gis-transformation");

    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d");

    let width, height, dpr;
    let animationFrame;

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    function resizeCanvas() {
        const rect = container.getBoundingClientRect();

        width = rect.width;
        height = rect.height;

        dpr = Math.min(window.devicePixelRatio || 1, 2);

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function drawLandscape() {
        // Background landscape
        const bg = ctx.createLinearGradient(0, 0, width, height);
        bg.addColorStop(0, "#243b32");
        bg.addColorStop(0.5, "#354a35");
        bg.addColorStop(1, "#172d38");

        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, width, height);

        // Vegetation and agricultural patches
        for (let i = 0; i < 95; i++) {
            const x = (Math.sin(i * 127.1) * 0.5 + 0.5) * width;
            const y = (Math.sin(i * 78.2) * 0.5 + 0.5) * height;

            const w = 12 + (i % 8) * 5;
            const h = 8 + (i % 6) * 4;

            ctx.fillStyle = [
                "#385c3b",
                "#527447",
                "#687c43",
                "#344e37",
                "#77764a"
            ][i % 5];

            ctx.beginPath();
            ctx.ellipse(x, y, w, h, i * 0.17, 0, Math.PI * 2);
            ctx.fill();
        }

        // Urban settlement blocks
        for (let i = 0; i < 65; i++) {
            const x = width * 0.55 + (i % 10) * 16;
            const y = height * 0.2 + Math.floor(i / 10) * 22;

            ctx.fillStyle = "#9b927c";
            ctx.fillRect(x, y, 8 + (i % 4) * 2, 6 + (i % 3) * 2);
        }

        // River
        ctx.beginPath();
        ctx.moveTo(0, height * 0.72);
        ctx.bezierCurveTo(
            width * 0.25, height * 0.55,
            width * 0.48, height * 0.95,
            width * 0.7, height * 0.68
        );
        ctx.bezierCurveTo(
            width * 0.82, height * 0.53,
            width * 0.9, height * 0.7,
            width, height * 0.57
        );

        ctx.strokeStyle = "#153e59";
        ctx.lineWidth = 19;
        ctx.stroke();

        ctx.strokeStyle = "rgba(104, 166, 190, 0.35)";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Road network
        ctx.beginPath();
        ctx.moveTo(width * 0.08, height * 0.15);
        ctx.lineTo(width * 0.42, height * 0.48);
        ctx.lineTo(width * 0.65, height * 0.36);
        ctx.lineTo(width * 0.93, height * 0.2);

        ctx.strokeStyle = "#b5a98d";
        ctx.lineWidth = 3;
        ctx.stroke();
    }

    function drawClassifiedMap(progress) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, width * progress, height);
        ctx.clip();

        // Thematic land-cover patches
        for (let i = 0; i < 95; i++) {
            const x = (Math.sin(i * 127.1) * 0.5 + 0.5) * width;
            const y = (Math.sin(i * 78.2) * 0.5 + 0.5) * height;

            const w = 12 + (i % 8) * 5;
            const h = 8 + (i % 6) * 4;

            ctx.fillStyle = [
                "#238b45", // Vegetation
                "#b7b33a", // Agriculture
                "#d65b38", // Built-up
                "#176bff"  // Water
            ][i % 4];

            ctx.beginPath();
            ctx.ellipse(x, y, w, h, i * 0.17, 0, Math.PI * 2);
            ctx.fill();
        }

        // Highlight urban blocks
        for (let i = 0; i < 65; i++) {
            const x = width * 0.55 + (i % 10) * 16;
            const y = height * 0.2 + Math.floor(i / 10) * 22;

            ctx.fillStyle = "#e45b3c";
            ctx.fillRect(x, y, 8 + (i % 4) * 2, 6 + (i % 3) * 2);
        }

        // River in classified output
        ctx.beginPath();
        ctx.moveTo(0, height * 0.72);
        ctx.bezierCurveTo(
            width * 0.25, height * 0.55,
            width * 0.48, height * 0.95,
            width * 0.7, height * 0.68
        );
        ctx.bezierCurveTo(
            width * 0.82, height * 0.53,
            width * 0.9, height * 0.7,
            width, height * 0.57
        );

        ctx.strokeStyle = "#087fe5";
        ctx.lineWidth = 19;
        ctx.stroke();

        // Raster grid
        const cell = Math.max(12, width / 45);

        ctx.strokeStyle = "rgba(23, 107, 255, 0.38)";
        ctx.lineWidth = 0.6;

        for (let x = 0; x < width; x += cell) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }

        for (let y = 0; y < height; y += cell) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }

        ctx.restore();
    }

    function drawScanLine(progress) {
        const x = width * progress;

        const glow = ctx.createLinearGradient(
            x - 24, 0, x + 24, 0
        );

        glow.addColorStop(0, "rgba(23, 107, 255, 0)");
        glow.addColorStop(0.5, "rgba(23, 107, 255, 0.45)");
        glow.addColorStop(1, "rgba(23, 107, 255, 0)");

        ctx.fillStyle = glow;
        ctx.fillRect(x - 24, 0, 48, height);

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);

        ctx.strokeStyle = "#55caff";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#176BFF";
        ctx.shadowBlur = 15;
        ctx.stroke();
        ctx.shadowBlur = 0;
    }

    function drawFrame(timestamp) {
        const duration = 14000;
        const progress = (timestamp % duration) / duration;

        // Pause briefly before and after transformation
        let reveal = 0;

        if (progress < 0.15) {
            reveal = 0;
        } else if (progress < 0.65) {
            reveal = (progress - 0.15) / 0.5;
        } else {
            reveal = 1;
        }

        ctx.clearRect(0, 0, width, height);

        drawLandscape();
        drawClassifiedMap(reveal);

        if (progress >= 0.15 && progress < 0.65) {
            drawScanLine(reveal);
        }

        // Subtle dark border
        const shade = ctx.createLinearGradient(0, 0, 0, height);
        shade.addColorStop(0, "rgba(8, 11, 18, 0.12)");
        shade.addColorStop(0.5, "rgba(8, 11, 18, 0)");
        shade.addColorStop(1, "rgba(8, 11, 18, 0.2)");

        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, width, height);
    }

    function animate(timestamp) {
        if (reducedMotion) {
            drawFrame(9000);
            return;
        }

        drawFrame(timestamp);
        animationFrame = requestAnimationFrame(animate);
    }

    window.addEventListener("resize", () => {
        resizeCanvas();
        if (reducedMotion) drawFrame(9000);
    });

    resizeCanvas();
    animationFrame = requestAnimationFrame(animate);
})();
