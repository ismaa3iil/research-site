# Historical Qibla Explorer

An interactive geospatial web application for exploring the Qibla orientations of **56 mosques** across the Islamic world (55 historical mosques + 1 modern geodetic reference in Casablanca), comparing great-circle paths on a **3D orthographic globe** and **4 2D map projections** (Equirectangular, Mercator, Natural Earth, and Makka-Centered Azimuthal Equidistant).

## Package Structure

- `index.html` — Application shell, layout, and scholarly modals (`Petra Debate Essay` & `References`).
- `styles.css` — Visual styling and responsive layout rules.
- `js/data.js` — Grounded coordinates, measured historical Qibla bearings, architectural phasing notes, and scholarly citations for all 56 mosques and preset world cities.
- `js/geodesy.js` — Pure-JavaScript spherical trigonometry, WGS84 Vincenty ellipsoidal geodesics, split 360° great circles, and the **exact spherical least-squares ($L_2$) optimal intersection solver**.
- `js/app.js` — D3-geo 3D globe & 2D projection renderer (up to `45×` zoom using `world-atlas@2.0.2/countries-50m.json`), interactive controls, multi-mosque comparison, Petra Debate mode, and Open-Meteo world city search.

## Mathematical Model: Least-Squares Optimal Point on the Sphere

Each selected mosque $i$ at unit 3D vector $\mathbf{p}_i \in S^2$ with measured bearing $\beta_i$ defines a great circle $C_i$ whose plane has unit normal vector $\mathbf{n}_i = \mathbf{p}_i \times \mathbf{t}_i$, where $\mathbf{t}_i$ is the local unit tangent vector along $\beta_i$.

For any candidate point $\mathbf{x} \in S^2$, the exact spherical distance to $C_i$ is:

$$d_i(\mathbf{x}) = R \cdot \arcsin\bigl(|\mathbf{x} \cdot \mathbf{n}_i|\bigr)$$

The solver in `js/geodesy.js` (`computeLeastSquaresOptimalPoint`) finds the global minimizer of $\sum_{i=1}^m d_i(\mathbf{x})^2$ on $S^2$ in two stages:
1. **Analytical Eigenvalue Initialization**: Forms the $3 \times 3$ symmetric matrix $M = \sum_{i=1}^m \mathbf{n}_i \mathbf{n}_i^T$ and computes the unit eigenvector $\mathbf{x}_0$ of its smallest eigenvalue via Jacobi rotations (disambiguating antipodes using the forward bearings of the mosques).
2. **Exact Riemannian Polish**: Runs Armijo-backtracking Riemannian gradient descent directly on $F(\mathbf{x}) = \sum_{i=1}^m [\arcsin(\mathbf{x} \cdot \mathbf{n}_i)]^2$ over $S^2$ to machine precision (`< 1e-11`), reporting the exact coordinates, RMS spherical distance to the selected great circles, distance to Makka, and distance to Petra.

## Running Locally

Open `index.html` via any local HTTP server (for example `python3 -m http.server 8000`) or open the single-file Canvas bundle directly in a browser.
