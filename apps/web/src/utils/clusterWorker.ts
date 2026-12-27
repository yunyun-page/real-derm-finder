/// <reference lib="webworker" />
import Supercluster from 'supercluster';
import type { PointFeature } from 'supercluster';

interface WorkerHospital {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

interface ClusterRequest {
  type: 'load';
  hospitals: WorkerHospital[];
}

interface QueryRequest {
  type: 'query';
  bbox: [number, number, number, number];
  zoom: number;
  token?: number;
}

type WorkerMessage = ClusterRequest | QueryRequest;

interface HospitalPointProperties {
  id: string;
  name: string;
}

let index: Supercluster<HospitalPointProperties, HospitalPointProperties> | null = null;

function toGeoJson(hospitals: WorkerHospital[]): PointFeature<HospitalPointProperties>[] {
  return hospitals.map((h) => ({
    type: 'Feature' as const,
    id: h.id,
    geometry: { type: 'Point' as const, coordinates: [h.lng, h.lat] },
    properties: { id: h.id, name: h.name },
  }));
}

self.onmessage = (event: MessageEvent<WorkerMessage>) => {
  const msg = event.data;
  try {
    if (msg.type === 'load') {
      index = new Supercluster<HospitalPointProperties, HospitalPointProperties>({
        radius: 34,
        maxZoom: 19,
        minPoints: 2,
      });
      index.load(toGeoJson(msg.hospitals));
      self.postMessage({ type: 'loaded', count: msg.hospitals.length });
      return;
    }
    if (!index) {
      self.postMessage({ type: 'error', reason: 'not-loaded' });
      return;
    }
    if (msg.type === 'query') {
      const current = index;
      const clusters = current.getClusters(msg.bbox, msg.zoom);
      const enriched = clusters.map((feature) => {
        const props = feature.properties;
        if (props && 'cluster_id' in props && typeof props.cluster_id === 'number') {
          const leaves = current.getLeaves(props.cluster_id, Infinity, 0);
          const memberIds = leaves
            .map((leaf) => {
              const leafProps = leaf.properties;
              return typeof leafProps?.id === 'string' ? leafProps.id : null;
            })
            .filter((id): id is string => id !== null);
          return { ...feature, properties: { ...props, memberIds } };
        }
        return feature;
      });
      self.postMessage({ type: 'clusters', clusters: enriched, token: msg.token });
      return;
    }
  } catch (err) {
    self.postMessage({ type: 'error', reason: err instanceof Error ? err.message : String(err) });
  }
};
