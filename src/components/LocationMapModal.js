import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { RealInteractiveMap } from './RealInteractiveMap';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const LocationMapModal = ({
  visible,
  onClose,
  latitude,
  longitude,
  address,
  title = 'Case Location',
  caseNo = '',
  category = 'Locked House',
  status = 'ACTIVE',
  categoryColor = '#7C3AED',
}) => {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.safeArea}>
        {/* Modal Top Navigation Bar */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={[styles.headerIconBadge, { backgroundColor: categoryColor }]}>
              <Ionicons name="map" size={16} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.headerTitle}>{title}</Text>
              <Text style={styles.headerSubtitle}>
                {caseNo ? `Case #${caseNo} • ` : ''}Tactical Map View
              </Text>
            </View>
          </View>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <Ionicons name="close" size={20} color="#F8FAFC" />
          </TouchableOpacity>
        </View>

        {/* Real Interactive Map Body */}
        <View style={styles.mapContainer}>
          <RealInteractiveMap
            latitude={latitude}
            longitude={longitude}
            address={address}
            title={title}
            caseNo={caseNo}
            category={category}
            status={status}
            categoryColor={categoryColor}
            height={SCREEN_HEIGHT - 110}
            showExternalLink={true}
            onClose={onClose}
          />
        </View>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0B132B',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: '#0F172A',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  headerIconBadge: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    color: '#F8FAFC',
    fontSize: 15,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#94A3B8',
    fontSize: 11,
    fontWeight: '500',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mapContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
});

export default LocationMapModal;
