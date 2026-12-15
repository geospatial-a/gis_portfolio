// Portfolio content. Category keys also drive the project filter.
const categories = {
  spatial: 'Spatial Analysis',
  sensing: 'Remote Sensing',
  ai: 'AI & Machine Learning',
  web: 'Web GIS',
  visual: 'Data Visualisation',
  maps: 'Cartography',
  automation: 'Data Engineering & Automation',
};

const projects = [
  {
    id: 'jobseeker',
    title: 'Jobseeker Support across New Zealand',
    subtitle: 'Spatiotemporal Analysis & 3D Visualisation',
    period: '2013–2026',
    categories: ['spatial', 'automation', 'visual', 'maps'],
    summary:
      'How did Jobseeker Support receipt change across New Zealand? I combined 53 quarterly releases with population estimates to compare 66 territorial authorities over 13 years.',
    stack: ['Python', 'GeoPandas', 'Pandas', 'NumPy', 'Forge3D', 'PyVista'],
    alt: 'September 2026 frame showing Jobseeker Support rates across New Zealand, the national trend and a height and colour key.',
    metrics: [
      ['13', 'years of analysis'],
      ['53', 'quarterly datasets'],
      ['66', 'territorial authorities'],
      ['12,333', 'extruded hexagons'],
      ['900', 'rendered frames'],
      ['5 km', 'hexagonal grid'],
    ],
    pipeline: [
      'Data Acquisition',
      'Data Harmonisation',
      'Population Normalisation',
      'Spatial Aggregation',
      'Hexagonal Grid',
      '3D Modelling',
      'Animated Visualisation',
    ],
    objective:
      'A change in recipient counts can reflect a change in population size. To compare places and quarters on the same basis, I calculated recipients per 100 residents aged 18–64, keeping the published national count as a separate series.',
    methodology:
      'I automated the acquisition and processing of Ministry of Social Development (MSD) workbooks from September 2013 to September 2026. I harmonised place names and historical reporting units against 2026 territorial authorities. Earlier Auckland figures approximate the current area by combining former authorities through December 2020.',
    implementation:
      'I estimated the population aged 18–64 from Stats NZ age bands, using two fifths of the 15–19 group and interpolating annual June estimates between years. September 2026 uses the June 2026 estimate. Python checks all 3,498 authority-quarter records for duplicates, invalid denominators, missing observations and rate errors. Four suppressed values in September 2013 remain missing.',
    detail:
      'I used spatial joins in NZTM2000 (EPSG:2193) to assign a 5 km hexagonal grid to authorities, then joined quarterly rates by authority. Forge3D instances a single extruded mesh across 12,333 cells. PyVista updates height and colour on a fixed scale and renders 900 frames at 30 frames per second. The animation interpolates between published observations for visual continuity.',
    results:
      'The national count rose from 126,470 to 220,611. In September 2026, Kawerau recorded about 17.7 recipients per 100 working-age residents, compared with 0.8 in Queenstown-Lakes. The quarterly series shows how the gap between areas changes over time.',
    application:
      'Councils, public agencies and consultants can use persistent differences to prioritise regional planning and socioeconomic monitoring. Comparing those areas with job locations, transport connections, service catchments and deprivation measures can help identify where employment access or public service delivery needs closer investigation.',
    limits:
      'Jobseeker Support receipt is not a measure of unemployment. Each hexagon repeats its territorial authority’s rate. The grid cannot locate individual recipients or show variation within an authority. Colour and height encode the same normalised rate. Grey denotes unpublished data. National totals can include records outside the mapped areas.',
    sources:
      'Ministry of Social Development (MSD) quarterly benefit fact sheets and Stats NZ population estimates.',
    tags: [
      'Spatial Analysis',
      'Data Engineering',
      'Python Automation',
      '3D Visualisation',
      'Spatiotemporal Analysis',
      'Socioeconomic GIS',
      'New Zealand',
    ],
  },
  {
    id: 'crop',
    title: 'Crop Classification with Sentinel-1',
    subtitle: 'Remote Sensing & Machine Learning',
    period: '2021 imagery',
    categories: ['sensing', 'ai', 'automation', 'spatial'],
    repo: 'rsv',
    maps: ['crop'],
    summary:
      'I used radar imagery and a Random Forest classifier to map wheat in the Atbasar region of Kazakhstan, where cloud cover can limit optical crop monitoring.',
    stack: ['Python', 'Rasterio', 'scikit-learn', 'ESA SNAP', 'GeoPandas', 'NumPy', 'SciPy'],
    alt: 'Atbasar crop classification over Sentinel-1 radar imagery, with field boundaries and predicted crop classes.',
    objective:
      'Identify wheat across large agricultural areas without manually tracing every field or relying on a cloud-free optical scene.',
    methodology:
      'I prepared Sentinel-1 SLC radar imagery in ESA SNAP using debursting, radiometric calibration, covariance and polarimetric decomposition, and terrain correction. The published Python configuration uses processed Sentinel-1B rasters from 28 June and 22 July 2021, aligned to the July grid with Rasterio WarpedVRT.',
    implementation:
      'I sampled labelled field polygons, balanced the training data and trained a 400-tree Random Forest. Window-based inference reads 512 × 512 pixel blocks, masks invalid values, assigns low-confidence predictions to an “other” class and applies a 3 × 3 median filter. The output is a tiled, compressed GeoTIFF.',
    results:
      'The workflow produced a regional wheat map while keeping memory use manageable. It gives agricultural analysts a repeatable way to screen fields and plan follow-up surveys.',
    limits:
      'The published map shows candidate crop classes. Limited barley reference samples meant I excluded barley from the final interpretation. A hold-out of sampled pixels cannot establish accuracy on unseen fields or across seasons.',
  },
  {
    id: 'people',
    title: 'Uninhabited Territory in New Zealand',
    subtitle: 'Population & Land Use',
    period: '2023 Census',
    categories: ['spatial', 'web', 'visual'],
    repo: 'uninhabited-territory-in-New-Zealand',
    live: true,
    summary:
      'An interactive comparison of settlement patterns, land cover, conservation land and terrain across Aotearoa New Zealand.',
    stack: ['Leaflet', 'JavaScript', 'Esri Leaflet', 'WMS', 'ArcGIS REST'],
    alt: 'People and Land web map of New Zealand with a population dashboard, map layers and census controls.',
    objective:
      'Examine why settlement is concentrated in some regions and sparse in others, and which physical or land-use constraints warrant investigation.',
    methodology:
      'I divided the 2023 Census usually resident population by land area for each Statistical Area 2 (SA2). Users can switch between density and population change from 2018 to 2023, then compare the patterns with land cover, public conservation land and topography.',
    implementation:
      'A Leaflet map combines Stats NZ feature services, Manaaki Whenua’s LCDB v6 WMS and Department of Conservation map services. The legend, explanatory text and dashboard change with the selected theme.',
    results:
      'The map helps planners investigate contrasts between urban centres and sparsely settled areas such as the Southern Alps and Fiordland. It gives context for questions about terrain, infrastructure and access.',
    limits:
      'An SA2 average cannot identify empty parcels. Sparse settlement does not imply vacant or developable land, and overlapping patterns alone cannot establish causation.',
  },
  {
    id: 'election',
    title: 'New Zealand 2026 Election Map',
    subtitle: 'Interactive Electoral Geography',
    period: '3 Nov 2026',
    categories: ['web', 'maps', 'visual'],
    repo: 'nz-2026-election-map',
    live: true,
    summary:
      'A pre-election reference map for exploring New Zealand’s 64 general and seven Māori electorates alongside national polling and participation figures.',
    stack: ['JavaScript', 'Leaflet', 'GeoJSON', 'ArcGIS REST'],
    alt: 'New Zealand general electorate boundaries with a search box, roll switcher and national pre-election indicators.',
    objective:
      'Make it easy to find a 2026 electorate and understand the differences between the general and Māori electoral geographies.',
    methodology:
      'I used the 2025 Representation Commission boundaries published by Stats NZ for the 2026 election. The 3 November 2026 snapshot brings together Electoral Commission enrolment figures, advance voting returns and the 1News–Verian national poll.',
    implementation:
      'The app queries two ArcGIS feature services for GeoJSON, normalises name fields and builds searchable Leaflet layers. Users can switch rolls, fit the selected boundary and inspect the map in light or dark mode.',
    results:
      'Users can compare overlapping electoral geographies and check the context and source of each national indicator in the same view.',
    limits:
      'This pre-election snapshot excludes official results and electorate winners. The national poll cannot predict individual electorate outcomes.',
  },
  {
    id: 'ndvi',
    title: 'Urban Greening in Astana',
    subtitle: 'NDVI Change Analysis',
    period: '2002–2024',
    categories: ['sensing', 'spatial', 'maps', 'visual'],
    maps: ['ndvi-2002', 'ndvi-2015', 'ndvi-2019', 'ndvi-2024', 'change'],
    summary:
      'I compared four June vegetation maps across five districts to identify where Astana gained green cover and where recovery lagged.',
    stack: ['ArcGIS', 'QGIS', 'Landsat', 'Sentinel-2', 'NDVI'],
    alt: 'June 2024 NDVI map of Astana with an inset showing vegetation in industrial districts.',
    objective: 'Give urban planners a consistent district-level view of vegetation change over 22 years.',
    methodology:
      'I mapped the normalised difference vegetation index (NDVI) for June 2002, 2015, 2019 and 2024 using Landsat and Sentinel-2 imagery. The analysis compares Esil, Almaty, Nura, Saryarka and Baikonyr.',
    implementation:
      'I classified vegetation density in ArcGIS and QGIS, mapped the districts and created an industrial-area inset for each observation year. A separate time-series chart compares district trends.',
    results:
      'Across the study, NDVI values ranged from approximately −0.1 to 0.5. Esil gained the most vegetation, including areas with new parks and planted forest belts. Almaty improved at all four observations. Nura and Saryarka showed gradual recovery on the outskirts. Industrial Baikonyr remained lowest, making it a priority for further investigation.',
    limits:
      'These four observations provide a baseline for future monitoring. Differences in sensors, weather and vegetation growth can influence NDVI, so the maps alone cannot isolate the effect of a planting programme.',
  },
  {
    id: 'atlas',
    title: 'Aotearoa — An Atlas of Middle-earth',
    subtitle: 'Custom Web Cartography',
    period: 'New Zealand',
    categories: ['maps', 'web', 'visual'],
    repo: 'new-zealand-middle-earth-atlas',
    live: true,
    summary:
      'A custom Canvas renderer connects real New Zealand landscapes with filming locations through scale-dependent symbols, labels and illustrated relief.',
    stack: ['JavaScript', 'Canvas', 'GeoJSON', 'Python', 'Web Mercator'],
    alt: 'Interactive illustrated atlas of New Zealand with engraved relief, hand-designed place markers and a searchable place index.',
    objective:
      'Combine geographic reference data and an illustrated map style while keeping labels legible and distinguishing mapped places from story references.',
    methodology:
      'I integrated GSHHG shorelines and lakes, WDBII rivers and Natural Earth shaded relief. The atlas combines Department of Conservation filming guidance with regional references from Greater Wellington and Tourism New Zealand. Published coordinates were converted to decimal degrees where available.',
    implementation:
      'A Python script bundles GeoJSON for a local JavaScript renderer. Canvas draws the Web Mercator basemap and overlays. Scale-dependent styling, collision tests, clustering and custom SVG symbols manage visual density. A measurement tool uses the Vincenty inverse method on WGS84 with a spherical fallback.',
    results:
      'The atlas integrates 266 vector features and 31 searchable entries. It maps 27 locations and keeps four story references without separate point geometry. Its core illustrated view runs without a live tile service.',
    limits:
      'Locations may be approximate. The shoreline is generalised, the shaded relief is an image and mountain symbols are illustrative. Trails are schematic. This independent fan atlas is unsuitable for navigation or surveying.',
  },
  {
    id: 'travel',
    title: 'Interactive Travel Atlas',
    subtitle: 'Mathematical Cartography',
    period: '9 countries',
    categories: ['web', 'visual', 'maps'],
    repo: 'my_travels',
    live: true,
    summary:
      'I built a custom Lambert conformal conic projection and an animated SVG route map to connect 15 flights across Asia and the Caucasus.',
    stack: ['JavaScript', 'SVG', 'HTML', 'CSS', 'Natural Earth'],
    alt: 'Aeroatlas route map showing curved flight paths from Astana across Asia, linked to a trip itinerary.',
    objective:
      'Represent a multi-leg journey on one regional map and keep the route, stop labels and itinerary synchronised across screen sizes.',
    methodology:
      'I transformed longitude and latitude into a custom Lambert conformal conic coordinate space centred on 77° E. The projected stops share a frame with the Natural Earth basemap.',
    implementation:
      'JavaScript generates quadratic Bézier paths in SVG and moves a marker along each leg. The timeline uses flight duration to pace the animation. Label placement responds to zoom and screen size, with keyboard access to stops.',
    results:
      'A linked route, itinerary and flight statistics let readers follow the journey or inspect individual stops. The same approach can explain other ordered movement datasets.',
    limits:
      'Curves illustrate connections between places. They do not reconstruct aircraft tracks, and playback time is compressed.',
  },
];

const maps = [
  [
    'coast',
    'Coastal landscapes and access',
    'Topography',
    2048,
    1143,
    'Illustrated coastal terrain with paths, streams, vegetation and numbered landmarks',
  ],
  [
    'aotearoa',
    'New Zealand · Illustrated relief',
    'Illustration',
    800,
    1192,
    'Illustrated map of New Zealand with mountain ranges, cities, a compass rose and a sailing ship',
  ],
  [
    'north',
    'Northern Kazakhstan · Hydrology and relief',
    'Topography',
    1491,
    1055,
    'River network and regional elevation maps of northern Kazakhstan with a national locator',
  ],
  [
    'crop',
    'Atbasar · Crop classification',
    'Remote sensing',
    2048,
    1448,
    'Sentinel-1 crop classification and reference fields in the Atbasar region in summer 2021',
  ],
  [
    'districts',
    'Astana · District boundaries',
    'Boundaries',
    1024,
    724,
    'Five colour-coded Astana districts and their location in Kazakhstan',
  ],
  [
    'soils',
    'Zhambyl Region · River basin soils',
    'Topography',
    1024,
    724,
    'Soil units of a river basin in the Zhambyl Region with an elevation inset',
  ],
  ...[2002, 2015, 2019, 2024].map((y) => [
    'ndvi-' + y,
    'Astana · NDVI, June ' + y,
    'Remote sensing',
    1024,
    723,
    'June ' + y + ' vegetation index by district in Astana, with a detail of the industrial area',
  ]),
  [
    'change',
    'Astana · NDVI trends, 2002–2024',
    'Remote sensing',
    1650,
    953,
    'Chart of vegetation index change over four June observations in five districts of Astana',
  ],
  [
    'districts-ru',
    'Astana · Districts, Russian edition',
    'Boundaries',
    1280,
    905,
    'Russian-language map of Astana’s districts with country and world locator maps',
  ],
  [
    'north-ru',
    'Northern Kazakhstan · Russian edition',
    'Topography',
    1280,
    905,
    'Russian-language hydrological and relief maps of northern Kazakhstan',
  ],
  [
    'soils-ru',
    'Zhambyl soils · Russian edition',
    'Topography',
    1280,
    905,
    'Russian-language river basin soil map with a shaded elevation inset',
  ],
].map(([id, title, type, width, height, alt]) => ({
  id,
  title,
  type,
  width,
  height,
  alt,
  src: 'assets/maps/' + id + (id === 'aotearoa' ? '.png' : '.jpg'),
  preview: 'assets/preview/' + id + '.webp',
}));

// MSD quarter, reported NZ total, Kawerau and Queenstown-Lakes rates per 100 (ages 18–64).
// September 2013 has a suppressed local count. Never replace it with zero.
const quarters = [
  ['2013-09', 126470, 16.2, null],
  ['2013-12', 130225, 17.8, 0.5],
  ['2014-03', 121953, 15.6, 0.5],
  ['2014-06', 121131, 15.8, 0.6],
  ['2014-09', 123133, 16.2, 0.5],
  ['2014-12', 124631, 17.9, 0.4],
  ['2015-03', 116893, 16.4, 0.4],
  ['2015-06', 118072, 15.6, 0.4],
  ['2015-09', 120901, 15.3, 0.5],
  ['2015-12', 122927, 16.0, 0.4],
  ['2016-03', 117134, 15.3, 0.3],
  ['2016-06', 117954, 15.0, 0.4],
  ['2016-09', 122284, 16.0, 0.4],
  ['2016-12', 124311, 16.7, 0.3],
  ['2017-03', 119405, 15.0, 0.3],
  ['2017-06', 118776, 13.1, 0.3],
  ['2017-09', 120726, 15.2, 0.3],
  ['2017-12', 123041, 16.0, 0.3],
  ['2018-03', 118755, 14.4, 0.2],
  ['2018-06', 122513, 12.9, 0.3],
  ['2018-09', 129643, 14.4, 0.3],
  ['2018-12', 134048, 15.6, 0.3],
  ['2019-03', 131720, 14.4, 0.3],
  ['2019-06', 136233, 14.7, 0.4],
  ['2019-09', 142931, 16.0, 0.4],
  ['2019-12', 147464, 16.4, 0.4],
  ['2020-03', 151745, 17.0, 0.5],
  ['2020-06', 190456, 18.7, 1.7],
  ['2020-09', 204116, 19.8, 1.8],
  ['2020-12', 212468, 20.6, 1.7],
  ['2021-03', 201300, 18.4, 1.5],
  ['2021-06', 190260, 17.6, 1.3],
  ['2021-09', 193635, 18.5, 1.4],
  ['2021-12', 187989, 17.7, 1.3],
  ['2022-03', 177642, 17.3, 1.2],
  ['2022-06', 170763, 16.2, 1.1],
  ['2022-09', 170037, 17.1, 0.9],
  ['2022-12', 170103, 17.6, 0.7],
  ['2023-03', 168498, 17.4, 0.6],
  ['2023-06', 173130, 17.1, 0.7],
  ['2023-09', 181509, 17.5, 0.8],
  ['2023-12', 189798, 17.8, 0.8],
  ['2024-03', 187986, 16.7, 0.7],
  ['2024-06', 196434, 17.1, 0.7],
  ['2024-09', 204765, 17.0, 0.8],
  ['2024-12', 213321, 18.5, 0.8],
  ['2025-03', 209838, 17.2, 0.8],
  ['2025-06', 216009, 17.4, 0.9],
  ['2025-09', 217818, 17.6, 0.9],
  ['2025-12', 223512, 18.3, 0.8],
  ['2026-03', 215214, 17.4, 0.8],
  ['2026-06', 218481, 17.8, 0.8],
  ['2026-09', 220611, 17.7, 0.8],
];
