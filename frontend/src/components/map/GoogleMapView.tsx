"use client";

import {
  GoogleMap,
  Marker,
  InfoWindow,
  useJsApiLoader,
} from "@react-google-maps/api";
import { useEffect, useMemo, useState } from "react";
import { Location } from "@/types/location";

interface GoogleMapViewProps {
  locations: Location[];
  selectedLocation: Location | null;
  onSelectLocation: (location: Location | null) => void;
}

const containerStyle = {
  width: "100%",
  height: "100%",
  borderRadius: "20px",
};

const defaultCenter = {
  lat: 40.7128,
  lng: -74.006,
};

const hasValidCoordinates = (location: Location) =>
  Number.isFinite(location.latitude) &&
  Number.isFinite(location.longitude);

export default function GoogleMapView({
  locations,
  selectedLocation,
  onSelectLocation,
}: GoogleMapViewProps) {
  const [selected, setSelected] = useState<Location | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const mappableLocations = useMemo(
    () => locations.filter(hasValidCoordinates),
    [locations]
  );

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey:
      process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY!,
  });

  useEffect(() => {
    if (!isLoaded || !map || !mappableLocations.length) return;

    if (mappableLocations.length === 1) {
      map.panTo({ lat: mappableLocations[0].latitude, lng: mappableLocations[0].longitude });
      map.setZoom(14);
      return;
    }

    const bounds = new google.maps.LatLngBounds();
    mappableLocations.forEach((location) => bounds.extend({ lat: location.latitude, lng: location.longitude }));
    map.fitBounds(bounds, 64);
  }, [isLoaded, mappableLocations, map]);

  useEffect(() => {
    if (!selectedLocation || !hasValidCoordinates(selectedLocation)) return;
    map?.panTo({ lat: selectedLocation.latitude, lng: selectedLocation.longitude });
  }, [selectedLocation, map]);

  if (!isLoaded) return <p>Loading map...</p>;

  const center =
    mappableLocations.length > 0
      ? {
          lat: mappableLocations[0].latitude,
          lng: mappableLocations[0].longitude,
        }
      : defaultCenter;
  const activeLocation = [selectedLocation, selected].find(
    (location): location is Location => Boolean(location && hasValidCoordinates(location))
  );

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={14}
      onLoad={setMap}
    >
      {mappableLocations.map((location, index) => (
        <Marker
          key={`${location.id}-${location.latitude}-${location.longitude}-${index}`}
          position={{
            lat: location.latitude,
            lng: location.longitude,
          }}
          onClick={() => {
            setSelected(location);
            onSelectLocation(location);
          }}
        />
      ))}

      {activeLocation && (
        <InfoWindow
          position={{
            lat: activeLocation.latitude,
            lng: activeLocation.longitude,
          }}
          onCloseClick={() => {
            setSelected(null);
            onSelectLocation(null);
          }}
        >
          <div style={{ maxWidth: 200 }}>
            <h4>{activeLocation.name}</h4>

            <p>{activeLocation.address}</p>

            <small>{activeLocation.borough}</small>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}
