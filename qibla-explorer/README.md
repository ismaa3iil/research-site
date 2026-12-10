# Historical Qibla Explorer

The library combines the original 56 records with the research observations
from the accompanying study. One building can have several observations
when the sources report alternate bearings, different phases, or different
prayer spaces. Catalogue dates, site coordinates used as proxies, and
inferred axes have notes in the library and research tables.

## Open the Explorer

Serve this directory with a static HTTP server and open `index.html`.
The data and numerical analysis are bundled. The basemap and its rendering
libraries use external CDNs, and world-city search uses Open-Meteo.

## Use the Petra Debate workspace

1. Select **Petra Debate**, choose a scenario, select a weighting and
   angular exclusion, then choose **Run comparison**. Open the input
   details to inspect the signed errors. Use **Show on map** to place the
   four points on the globe.
2. Use **Add Madina to the 19** to compare a directional observation with
   the 19 Petra-classified entries. Use **Mamluk without Tripoli** for a
   matched leave-one-site-out comparison. Use **Seven fitted regional
   directions** for raw or floored RMS weighting and region removal.
3. Expand the stability experiment to perturb bearings reproducibly,
   omit each of the 19, or enumerate additions from the seven-site pool.
4. The **Chronology**, **Later mosques**, and **Research tables** sections
   provide archived measurements and tests. Research tables and numerical
   fits are exportable as CSV. A snapshot stores input settings and the
   current fit in local browser storage or in a portable JSON file.

## Numerical model

For a candidate point x and a great-circle unit pole n, the distance is
R asin(|x · n|). P minimizes the sum of absolute distances and P′
minimizes their squared sum. P″ and P‴ minimize the sum of absolute
and squared angular residuals. The residual is the wrapped difference
between the observed azimuth and the initial bearing to x.

P and P′ have equal antipodal solutions. The reported endpoint maximizes
the number of forward directions, with their summed projections breaking
a tie. Comparisons also report the smaller axis movement. The directional
fits exclude a circle of configurable radius around each site and its
antipode. The default is 10 km. Inspect the nearest-site column for
boundary solutions. The L1 great-circle search uses pairwise intersections.
The remaining searches use multiple spherical starts and tangent-plane
refinement. These numerical fits provide approximate minima. The archived
tables used the original Python analysis with different numerical methods.

Equal-region weighting divides each contribution by the number of
observations in its region. For the seven regional references, RMS weighting
scales each residual by its regional RMS before applying the power. The 10°
option gives low-RMS references a denominator of at least 10°.

## Rebuild the bundled study data

From the research workspace, run
`python qibla-publication/new-version/build-research-data.py`.
The generator reads the primary CSVs in `petra-stability` and writes
`js/research-data.js`. The app can be deployed without the Python sources
or original CSVs.
