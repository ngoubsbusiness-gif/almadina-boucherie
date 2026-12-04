'use client';

import React, { useEffect, useState } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';

interface ContactMapProps {
  apiKey: string;
  lat: number;
  lng: number;
  shopName: string;
  address: string;
}

function BoutiqueMarker({
  lat,
  lng,
  shopName,
  address,
}: {
  lat: number;
  lng: number;
  shopName: string;
  address: string;
}) {
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerRef, marker] = useAdvancedMarkerRef();

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={{ lat, lng }}
        onClick={() => setInfoOpen(true)}
        title={shopName}
      >
        <Pin
          background="#C9A45C"
          borderColor="#0B0B0C"
          glyphColor="#0B0B0C"
          scale={1.25}
        />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={260}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#141312]">
            <p className="font-semibold text-sm">{shopName}</p>
            <p className="mt-1 text-xs text-[#141312]/75">{address}</p>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function ContactMap({
  apiKey,
  lat,
  lng,
  shopName,
  address,
}: ContactMapProps) {
  const [quotaExceeded, setQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuota = () => setQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);

    const win = window as unknown as { gm_authFailure?: () => void };
    win.gm_authFailure = () => {
      window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
    };

    const origError = console.error;
    console.error = (...args: unknown[]) => {
      origError.apply(console, args);
      const msg = args.map((a) => String(a)).join(' ');
      if (
        msg.includes('OverQuotaMapError') ||
        msg.includes('QuotaExceededError')
      ) {
        window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
      }
    };

    return () => {
      window.removeEventListener('gmp-quota-exceeded', onQuota);
      console.error = origError;
    };
  }, []);

  if (!apiKey) {
    return (
      <div className="flex h-[380px] w-full flex-col items-center justify-center rounded-sm border border-[#141312]/15 bg-[#EFEAE0] p-6 text-center text-[#141312]">
        <p className="font-serif text-xl font-semibold">{shopName}</p>
        <p className="mt-2 text-sm text-[#141312]/70">{address}</p>
        <p className="mt-3 text-xs text-[#141312]/55">
          Coordonnées GPS : {lat.toFixed(4)}, {lng.toFixed(4)}
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden rounded-sm border border-[#141312]/15">
      {quotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <div className="h-[400px] w-full">
        <APIProvider apiKey={apiKey} libraries={['marker']} language="fr">
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={{ lat, lng }}
            defaultZoom={14}
            gestureHandling="greedy"
            internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            className="h-full w-full"
          >
            <BoutiqueMarker
              lat={lat}
              lng={lng}
              shopName={shopName}
              address={address}
            />
          </GoogleMap>
        </APIProvider>
      </div>
    </div>
  );
}
