const inputs = [
  "v1x", "v1y", "v2x", "v2y",
  "w1", "w2", "transform-select",
  "eig-a", "eig-d"
];

inputs.forEach(id => {
  document.getElementById(id).addEventListener("input", calculateAll);
});
document.getElementById("btn-calc").addEventListener("click", calculateAll);

function getTransformMatrix(type) {
  switch (type) {
    case "scale": return [[1.2, 0], [0, 1.2]];
    case "reflect": return [[1, 0], [0, -1]];
    case "shear": return [[1, 0.5], [0, 1]];
    default: return [[1, 0], [0, 1]];
  }
}

function drawVectors(vComb, vTrans) {
  const canvas = document.getElementById("vector-canvas");
  const ctx = canvas.getContext("2d");
  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const scale = 1.1; // skala tampilan agar vektor 0-100 muat

  ctx.clearRect(0, 0, w, h);

  // Sumbu X dan Y
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, cy); ctx.lineTo(w, cy);
  ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
  ctx.stroke();

  function plotArrow(vec, color, label) {
    const tx = cx + vec[0] * scale;
    const ty = cy - vec[1] * scale;
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(tx, ty, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillText(label, tx + 6, ty - 6);
  }

  plotArrow(vComb, "#2563eb", `V(${vComb[0].toFixed(1)}, ${vComb[1].toFixed(1)})`);
  plotArrow(vTrans, "#dc2626", `T(V)(${vTrans[0].toFixed(1)}, ${vTrans[1].toFixed(1)})`);
}

function calculateAll() {
  const v1x = parseFloat(document.getElementById("v1x").value);
  const v1y = parseFloat(document.getElementById("v1y").value);
  const v2x = parseFloat(document.getElementById("v2x").value);
  const v2y = parseFloat(document.getElementById("v2y").value);
  const w1 = parseFloat(document.getElementById("w1").value);
  const w2 = parseFloat(document.getElementById("w2").value);

  // 1. Aksioma Ruang Vektor (validasi bilangan real & sifat penutupan)
  const valid = [v1x, v1y, v2x, v2y, w1, w2].every(n => !isNaN(n));
  const axiomEl = document.getElementById("axiom-result");
  if (!valid) {
    axiomEl.textContent = "Input tidak valid (mengandung NaN). Operasi ruang vektor gagal.";
    return;
  }
  const sum = [v1x + v2x, v1y + v2y];
  axiomEl.innerHTML =
    `Status: <b>Valid di ℝ²</b> (tertutup terhadap penjumlahan & perkalian skalar).<br>` +
    `V1 + V2 = (${sum[0]}, ${sum[1]}) ∈ ℝ².`;

  // 2. Kombinasi Linear: w1*V1 + w2*V2
  const cx = w1 * v1x + w2 * v2x;
  const cy = w1 * v1y + w2 * v2y;
  document.getElementById("comb-result").innerHTML =
    `${w1}(${v1x}, ${v1y}) + ${w2}(${v2x}, ${v2y}) = <b>(${cx.toFixed(2)}, ${cy.toFixed(2)})</b>`;

  // 3. Basis Ruang Vektor: det([v1x, v2x; v1y, v2y])
  const det = v1x * v2y - v2x * v1y;
  const basisEl = document.getElementById("basis-result");
  if (Math.abs(det) > 1e-6) {
    basisEl.innerHTML =
      `det = (${v1x}×${v2y}) - (${v2x}×${v1y}) = <b>${det.toFixed(2)} ≠ 0</b>.<br>` +
      `V1 dan V2 <b>bebas linear</b> → membentuk <b>basis</b> di ℝ².`;
  } else {
    basisEl.innerHTML =
      `det = <b>0</b> → V1 dan V2 <b>bergantung linear</b> (tidak membentuk basis ℝ²).`;
  }

  // 4. Transformasi Linear
  const type = document.getElementById("transform-select").value;
  const A = getTransformMatrix(type);
  const tx = A[0][0] * cx + A[0][1] * cy;
  const ty = A[1][0] * cx + A[1][1] * cy;
  document.getElementById("transform-result").innerHTML =
    `Hasil T(V) = A · V = <b>(${tx.toFixed(2)}, ${ty.toFixed(2)})</b>`;
  drawVectors([cx, cy], [tx, ty]);

  // 5. Nilai Eigen & Vektor Eigen untuk matriks diagonal [a, 0; 0, d]
  const a = parseFloat(document.getElementById("eig-a").value) || 0;
  const d = parseFloat(document.getElementById("eig-d").value) || 0;
  document.getElementById("eigen-result").innerHTML =
    `Untuk matriks diagonal [[${a}, 0], [0, ${d}]]:<br>` +
    `• λ₁ = <b>${a}</b> dengan vektor eigen <b>(1, 0)</b><br>` +
    `• λ₂ = <b>${d}</b> dengan vektor eigen <b>(0, 1)</b>`;
}

calculateAll();
