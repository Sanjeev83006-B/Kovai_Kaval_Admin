import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  Image,
  TouchableOpacity,
  PanResponder,
  Animated,
  ActivityIndicator,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  isValidCoordinate,
  latLngToSubTilePixel,
  openInExternalMaps,
} from '../services/locationService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TILE_SIZE = 256;
const GRID_RADIUS = 2; // 5x5 tile grid for smooth panning coverage

export const RealInteractiveMap = ({
  latitude,
  longitude,
  address,
  title = 'Case Location',
  caseNo = '',
  category = 'Locked House',
  status = 'ACTIVE',
  categoryColor = '#7C3AED',
  height = 360,
  showExternalLink = true,
  onClose = null,
}) => {
  const hasValidCoords = isValidCoordinate(latitude, longitude);
  const pLat = hasValidCoords ? parseFloat(latitude) : null;
  const pLng = hasValidCoords ? parseFloat(longitude) : null;

  const [zoom, setZoom] = useState(16); // Default to street & residential building level
  const [mapMode, setMapMode] = useState('STANDARD'); // 'STANDARD' (OSM) | 'VOYAGER' (CartoDB)
  const [tileErrorCount, setTileErrorCount] = useState(0);

  // Pan offset animated values
  const pan = useRef(new Animated.ValueXY({ x: 0, y: 0 })).current;
  const panOffset = useRef({ x: 0, y: 0 });

  // Radar pulse animation for the target pin
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  // Reset pan whenever coordinates or zoom changes
  useEffect(() => {
    pan.setValue({ x: 0, y: 0 });
    panOffset.current = { x: 0, y: 0 };
  }, [latitude, longitude, zoom]);

  // PanResponder for smooth finger drag
  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: (_, gestureState) => {
          return Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2;
        },
        onPanResponderGrant: () => {
          pan.setOffset({
            x: panOffset.current.x,
            y: panOffset.current.y,
          });
          pan.setValue({ x: 0, y: 0 });
        },
        onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
          useNativeDriver: false,
        }),
        onPanResponderRelease: (_, gestureState) => {
          panOffset.current.x += gestureState.dx;
          panOffset.current.y += gestureState.dy;
          pan.flattenOffset();
        },
      }),
    [pan]
  );

  const handleRecenter = () => {
    Animated.spring(pan, {
      toValue: { x: 0, y: 0 },
      friction: 7,
      tension: 40,
      useNativeDriver: false,
    }).start(() => {
      panOffset.current = { x: 0, y: 0 };
    });
  };

  const handleZoomIn = () => {
    if (zoom < 18) setZoom((z) => z + 1);
  };

  const handleZoomOut = () => {
    if (zoom > 13) setZoom((z) => z - 1);
  };

  if (!hasValidCoords) {
    return (
      <View style={[styles.unavailableContainer, { height }]}>
        <View style={styles.unavailableIconBox}>
          <Ionicons name="location-outline" size={36} color="#94A3B8" />
        </View>
        <Text style={styles.unavailableTitle}>Location Coordinates Unavailable</Text>
        <Text style={styles.unavailableSubtitle}>
          Precise GPS telemetry has not been registered for this record.
        </Text>
        {address ? (
          <View style={styles.addressBox}>
            <Ionicons name="business-outline" size={16} color="#64748B" />
            <Text style={styles.addressBoxText} numberOfLines={3}>
              {address}
            </Text>
          </View>
        ) : null}
      </View>
    );
  }

  // Calculate center tile & sub-tile pixel offset
  const { tileX: centerTileX, tileY: centerTileY, pixelX, pixelY } = latLngToSubTilePixel(
    pLat,
    pLng,
    zoom,
    TILE_SIZE
  );

  // Generate grid tiles around center
  const tiles = [];
  const maxTile = Math.pow(2, zoom);

  for (let dy = -GRID_RADIUS; dy <= GRID_RADIUS; dy++) {
    for (let dx = -GRID_RADIUS; dx <= GRID_RADIUS; dx++) {
      const tx = (centerTileX + dx + maxTile) % maxTile;
      const ty = centerTileY + dy;
      if (ty >= 0 && ty < maxTile) {
        let tileUrl;
        if (mapMode === 'SATELLITE') {
          // Esri World Imagery (High resolution satellite)
          tileUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${ty}/${tx}`;
        } else if (mapMode === 'TOPO') {
          // Esri World Topo Map
          tileUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/${zoom}/${ty}/${tx}`;
        } else {
          // Esri World Street Map (Clean, high-resolution street map with real buildings & roads, zero key required)
          tileUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/${zoom}/${ty}/${tx}`;
        }

        tiles.push({
          key: `${zoom}-${tx}-${ty}`,
          url: tileUrl,
          left: (dx * TILE_SIZE) - pixelX + (SCREEN_WIDTH / 2),
          top: (dy * TILE_SIZE) - pixelY + (height / 2),
        });
      }
    }
  }

  const radarScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 2.4],
  });

  const radarOpacity = pulseAnim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0.8, 0.4, 0],
  });

  return (
    <View style={[styles.container, { height }]}>
      {/* Pan & Drag Canvas */}
      <Animated.View
        style={[
          styles.mapCanvas,
          {
            transform: [{ translateX: pan.x }, { translateY: pan.y }],
          },
        ]}
        {...panResponder.panHandlers}
      >
        {/* Raster Map Tiles Grid */}
        {tiles.map((t) => (
          <Image
            key={t.key}
            source={{ uri: t.url }}
            style={[styles.tileImage, { left: t.left, top: t.top }]}
            onError={() => setTileErrorCount((c) => c + 1)}
          />
        ))}

        {/* 📍 Central Target Pin (Exactly Centered on Lat/Lng) */}
        <View
          style={[
            styles.pinWrapper,
            {
              left: SCREEN_WIDTH / 2,
              top: height / 2,
            },
          ]}
          pointerEvents="none"
        >
          {/* Pulsing Radar Ring */}
          <Animated.View
            style={[
              styles.radarRing,
              {
                borderColor: categoryColor,
                backgroundColor: categoryColor,
                transform: [{ scale: radarScale }],
                opacity: radarOpacity,
              },
            ]}
          />

          {/* Tactical Marker Badge */}
          <View style={[styles.markerBadge, { backgroundColor: categoryColor }]}>
            <Ionicons name="pin" size={18} color="#FFFFFF" />
          </View>

          {/* Marker Anchor Point Pin */}
          <View style={[styles.markerStem, { borderTopColor: categoryColor }]} />
        </View>
      </Animated.View>

      {/* Top Floating HUD: Case & Coordinate Details */}
      <View style={styles.topHudContainer} pointerEvents="box-none">
        <View style={styles.hudCard}>
          <View style={styles.hudHeaderRow}>
            <View style={[styles.categoryBadge, { backgroundColor: categoryColor }]}>
              <Text style={styles.categoryBadgeText}>{category.toUpperCase()}</Text>
            </View>
            {caseNo ? (
              <Text style={styles.caseNoText}>{caseNo}</Text>
            ) : null}
            <View style={styles.statusBadge}>
              <Text style={styles.statusBadgeText}>{status}</Text>
            </View>
            {onClose ? (
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <Ionicons name="close" size={16} color="#FFFFFF" />
              </TouchableOpacity>
            ) : null}
          </View>

          <Text style={styles.addressText} numberOfLines={2}>
            {address || 'Target Location'}
          </Text>

          <View style={styles.telemetryRow}>
            <View style={styles.telemetryItem}>
              <Ionicons name="navigate-outline" size={12} color="#10B981" />
              <Text style={styles.telemetryVal}>
                {pLat.toFixed(5)}° N, {pLng.toFixed(5)}° E
              </Text>
            </View>
            <View style={styles.telemetryItem}>
              <Ionicons name="cube-outline" size={12} color="#60A5FA" />
              <Text style={styles.telemetryVal}>ZOOM {zoom}x</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Floating Tactical Controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity
          style={styles.controlBtn}
          onPress={handleZoomIn}
          disabled={zoom >= 18}
        >
          <Ionicons name="add" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlBtn}
          onPress={handleZoomOut}
          disabled={zoom <= 13}
        >
          <Ionicons name="remove" size={20} color="#FFFFFF" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.controlBtn} onPress={handleRecenter}>
          <Ionicons name="locate" size={18} color="#10B981" />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.controlBtn}
          onPress={() => {
            if (mapMode === 'STANDARD') setMapMode('SATELLITE');
            else if (mapMode === 'SATELLITE') setMapMode('TOPO');
            else setMapMode('STANDARD');
          }}
        >
          <Ionicons
            name={mapMode === 'SATELLITE' ? 'planet' : mapMode === 'TOPO' ? 'image' : 'map'}
            size={18}
            color="#38BDF8"
          />
        </TouchableOpacity>

        {showExternalLink ? (
          <TouchableOpacity
            style={[styles.controlBtn, styles.externalNavBtn]}
            onPress={() => openInExternalMaps(pLat, pLng, `${title} - ${address}`)}
          >
            <Ionicons name="navigate" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Map Attribution Watermark */}
      <View style={styles.attributionBox} pointerEvents="none">
        <Text style={styles.attributionText}>© Esri, HERE, Garmin • TN Police GIS</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    backgroundColor: '#0F172A',
    overflow: 'hidden',
    position: 'relative',
  },
  mapCanvas: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#0F172A',
  },
  tileImage: {
    position: 'absolute',
    width: TILE_SIZE,
    height: TILE_SIZE,
    backgroundColor: '#1E293B',
  },
  pinWrapper: {
    position: 'absolute',
    marginLeft: -18,
    marginTop: -38,
    width: 36,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radarRing: {
    position: 'absolute',
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2,
  },
  markerBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 8,
    zIndex: 2,
  },
  markerStem: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -2,
    zIndex: 1,
  },
  topHudContainer: {
    position: 'absolute',
    top: 10,
    left: 12,
    right: 12,
    zIndex: 10,
  },
  hudCard: {
    backgroundColor: 'rgba(15, 23, 42, 0.92)',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.3)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 6,
  },
  hudHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  categoryBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 5,
    marginRight: 8,
  },
  categoryBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  caseNoText: {
    color: '#F8FAFC',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  statusBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: '#10B981',
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 6,
  },
  statusBadgeText: {
    color: '#10B981',
    fontSize: 10,
    fontWeight: '700',
  },
  closeBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addressText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
    marginBottom: 6,
  },
  telemetryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 5,
  },
  telemetryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  telemetryVal: {
    color: '#94A3B8',
    fontSize: 11,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontWeight: '600',
  },
  controlsContainer: {
    position: 'absolute',
    right: 12,
    bottom: 24,
    gap: 8,
    zIndex: 10,
  },
  controlBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  externalNavBtn: {
    backgroundColor: '#1D4ED8',
    borderColor: '#3B82F6',
  },
  attributionBox: {
    position: 'absolute',
    bottom: 4,
    left: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    zIndex: 5,
  },
  attributionText: {
    color: '#94A3B8',
    fontSize: 9,
  },
  unavailableContainer: {
    width: '100%',
    backgroundColor: '#1E293B',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderWidth: 1,
    borderColor: '#334155',
  },
  unavailableIconBox: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  unavailableTitle: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  unavailableSubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 12,
  },
  addressBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F172A',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#334155',
    maxWidth: '90%',
    gap: 8,
  },
  addressBoxText: {
    color: '#CBD5E1',
    fontSize: 12,
    flex: 1,
  },
});

export default RealInteractiveMap;
