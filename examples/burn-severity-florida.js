/* ============================================================
   Where large fires have burned Florida more than once, 1984-2024
   Google Earth Engine Code Editor script (https://code.earthengine.google.com)

   Author : Alan Ivory, University of Florida
   Data   : Monitoring Trends in Burn Severity (MTBS) annual mosaics, 30 m
            USFS/GTAC/MTBS/annual_burn_severity_mosaics/v1
            U.S. Census state boundaries: TIGER/2018/States
   Method : count the years in which each pixel burned at low, moderate or high severity,
            then sum the burned area for each year.
   Units  : area in hectares (1 ha = 10,000 square meters).
   Limits : MTBS maps large fires only (about 500 acres, or 200 ha, and up in the East), and it
            includes prescribed fires. Small fires are missing, so these are not totals for all fire.

   Run    : paste into the Code Editor and press Run. For the final numbers, start the two
            exports from the Tasks tab; the chart in the Console uses a coarser scale to stay quick.
   ============================================================ */

// ---------- 1. settings ----------
var firstYear = 1984;
var lastYear = 2024;
var exportScale = 30;     // meters, the native MTBS pixel size
var chartScale = 300;     // meters, coarser so that the chart draws quickly

var florida = ee.FeatureCollection('TIGER/2018/States').filter(ee.Filter.eq('NAME', 'Florida'));
var mtbs = ee.ImageCollection('USFS/GTAC/MTBS/annual_burn_severity_mosaics/v1').select('Severity');

// ---------- 2. one burned / not burned image per year ----------
// MTBS classes: 1 unburned to low, 2 low, 3 moderate, 4 high, 5 increased greenness, 6 not mapped.
// Classes 2 to 4 count as burned here.
var years = ee.List.sequence(firstYear, lastYear);
var burnedByYear = ee.ImageCollection.fromImages(years.map(function (y) {
  var start = ee.Date.fromYMD(ee.Number(y).toInt(), 1, 1);
  var severity = mtbs.filterDate(start, start.advance(1, 'year')).max();
  return severity.gte(2).and(severity.lte(4)).unmask(0).rename('burned')
    .set('year', ee.Number(y).toInt());
}));

// ---------- 3. how many years did each pixel burn? ----------
var timesBurned = burnedByYear.sum().rename('years_burned').toByte().clip(florida);

Map.centerObject(florida, 7);
Map.addLayer(ee.Image(1).clip(florida), {palette: ['f1e4c8']}, 'Florida');
Map.addLayer(timesBurned.selfMask(), {min: 1, max: 6, palette: ['eebd86', 'd98236', 'a94409', '5e2508']},
  'Years burned, 1 to 6 or more');

// ---------- 4. burned area by year ----------
var areaByYear = function (scale) {
  return ee.FeatureCollection(burnedByYear.map(function (img) {
    var area = img.multiply(ee.Image.pixelArea()).divide(1e4)      // square meters -> hectares
      .reduceRegion({reducer: ee.Reducer.sum(), geometry: florida.geometry(), scale: scale,
        crs: 'EPSG:5070', maxPixels: 1e10, tileScale: 4});         // 5070 = equal-area projection for the U.S.
    return ee.Feature(null, {year: img.get('year'), burned_ha: area.get('burned')});
  }));
};

print(ui.Chart.feature.byFeature(areaByYear(chartScale), 'year', ['burned_ha'])
  .setChartType('ColumnChart')
  .setOptions({
    title: 'Area burned by large fires in Florida (approximate, 300 m)',
    hAxis: {title: 'Year', format: '####'}, vAxis: {title: 'Hectares'},
    legend: {position: 'none'}, colors: ['#a94409']
  }));

// ---------- 5. legend ----------
var legend = ui.Panel({style: {position: 'bottom-left', padding: '8px 12px'}});
legend.add(ui.Label('Years burned, 1984-2024', {fontWeight: 'bold'}));
[['eebd86', '1'], ['d98236', '2 to 3'], ['a94409', '4 to 5'], ['5e2508', '6 or more']].forEach(function (row) {
  legend.add(ui.Panel([
    ui.Label('', {backgroundColor: '#' + row[0], padding: '8px', margin: '0 8px 4px 0'}),
    ui.Label(row[1], {margin: '0 0 4px 0'})
  ], ui.Panel.Layout.flow('horizontal')));
});
Map.add(legend);

// ---------- 6. exports (start them from the Tasks tab) ----------
Export.image.toDrive({image: timesBurned, description: 'florida_years_burned_1984_2024', region: florida.geometry(),
  scale: exportScale, crs: 'EPSG:5070', maxPixels: 1e10});
Export.table.toDrive({collection: areaByYear(exportScale), description: 'florida_burned_area_by_year', fileFormat: 'CSV',
  selectors: ['year', 'burned_ha']});
