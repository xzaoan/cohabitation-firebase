# Shader Lab — Blender 節點式材質學習系統

一個瀏覽器中的 Blender Shader Editor 模擬器：用節點連連看的方式學習程序化材質（Procedural Texturing）與 PBR 著色原理，並在右側 3D 視窗即時看到「真實」的渲染效果——每次連線、每次拖動滑桿，物件外觀都會立刻重新計算。

## 這是什麼

- **節點編輯器**（下方）：仿 Blender Shader Editor 的節點式介面，插槽顏色與 Blender 一致（黃=顏色、紫藍=向量、灰=數值、綠=著色器）。
- **3D 預覽視窗**（上方）：即時把節點圖編譯成一段 GLSL fragment shader，套用在球體/立方體/環結/平面上渲染，內建 Cook-Torrance GGX PBR 光照模型（三點光源 + 天空/地面環境光近似），效果比純色塊預覽更接近真實材質觀感。
- **節點說明面板**（右側）：點選任一節點，顯示它的用途，以及每個插槽/參數的教學說明。
- **範例材質**（頂部工具列）：基本材質、程序化棋盤格、雜訊大理石、金屬/塑膠遮罩，一鍵載入現成節點圖，用來理解典型 pattern。

## 支援的節點（MVP 範圍）

| 節點 | 用途 |
| --- | --- |
| Texture Coordinate | 提供 Generated / UV / Normal 座標，餵給程序化紋理節點 |
| Noise Texture | fBm 雜訊，做雲、木紋、粗糙度變化等效果的基礎 |
| Checker Texture | 棋盤格圖案，常用於地板或當作遮罩 |
| Color Ramp | 把灰階值映射成漸層顏色 |
| Mix Color | 依 Factor 用不同模式（Mix/Add/Multiply/Screen/Subtract/Overlay）混合兩個顏色 |
| Math | 基礎數學運算（Add/Multiply/Power/Clamp…） |
| Principled BSDF | PBR 核心著色器：Base Color / Metallic / Roughness / Emission |
| Material Output | 節點圖的最終輸出，接到 Surface 才會顯示在預覽視窗 |

## 已知簡化（相較真實 Blender）

- 沒有完整節點類型庫（例如 Bump/Normal Map、Voronoi、Wave、Displacement、Volume 尚未實作）。
- 沒有 HDRI 環境貼圖反射（IBL），金屬材質只靠固定三點光源 + 近似環境光估算，因此在無高光的角度會偏暗——這是刻意的簡化，之後可加入環境貼圖採樣改善。
- Texture Coordinate 的「Generated」以物件空間座標近似，未做真正的 bounding-box 正規化。

## 開發

```bash
npm install
npm run dev      # 啟動開發伺服器
npm run build    # 型別檢查 + 打包
npm run lint     # oxlint
```

## 技術棧

React 19 + TypeScript + Vite、[@xyflow/react](https://reactflow.dev/)（節點編輯器）、[@react-three/fiber](https://r3f.docs.pmnd.rs/) / three.js（3D 預覽 + 自訂 GLSL ShaderMaterial）、Zustand（節點圖狀態管理）、Tailwind CSS v4。

節點圖 → GLSL 的編譯邏輯在 `src/compiler/compileGraph.ts`：從 Material Output 沿著連線往回做拓樸排序，為每個節點產生一段 GLSL 敘述，串接成完整的 fragment shader 後即時編譯進 `THREE.ShaderMaterial`。新增節點類型只需在 `src/nodeDefs/` 新增一個定義檔（輸入/輸出插槽 + GLSL emit 函式）並註冊到 `src/nodeDefs/index.ts`。
