/* global importScripts */
'use strict';

self.window = self;
importScripts('geodesy.js', 'data.js', 'petra-fits.js', 'centroid-lab-math.js');

self.onmessage = ({ data: { points, options } }) => {
  try {
    const result = self.QIBLA_CENTROID_LAB_MATH.experiment(points, options, (completed, total) =>
      self.postMessage({ type: 'progress', completed, total }));
    self.postMessage({ type: 'result', result });
  } catch (error) {
    self.postMessage({ type: 'error', message: error.message });
  }
};
