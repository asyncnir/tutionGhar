import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  Modal,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ArrowLeft, Users, Clock, Video, VideoOff, Mic, MicOff, Phone } from 'lucide-react-native';
import JitsiMeetComponent from '@/components/JitsiMeet';

interface ClassInfo {
  id: string;
  name: string;
  subject: string;
  grade: string;
  students: number;
  time: string;
}

const LiveClass = () => {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [isInCall, setIsInCall] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [studentsJoined, setStudentsJoined] = useState(0);

  // Mock class data - in real app, fetch from API
  const classInfo: ClassInfo = {
    id: params.classId as string || '1',
    name: params.className as string || 'Mathematics Grade 10',
    subject: params.subject as string || 'Mathematics',
    grade: params.grade as string || 'Grade 10',
    students: parseInt(params.students as string) || 25,
    time: params.time as string || '10:00 AM - 11:30 AM',
  };

  // Generate room name based on class info
  const roomName = `class-${classInfo.id}-${Date.now()}`;
  const teacherName = 'Prof. Ramesh Sharma'; // In real app, get from user context

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isInCall) {
      interval = setInterval(() => {
        setCallDuration(prev => prev + 1);
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isInCall]);

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleStartLiveClass = () => {
    setIsLoading(true);
    
    // Simulate API call to notify students
    setTimeout(() => {
      setIsLoading(false);
      setIsInCall(true);
      
      // Simulate students joining over time
      const joinInterval = setInterval(() => {
        setStudentsJoined(prev => {
          const newCount = prev + Math.floor(Math.random() * 3) + 1;
          if (newCount >= classInfo.students) {
            clearInterval(joinInterval);
            return classInfo.students;
          }
          return newCount;
        });
      }, 2000);
    }, 1500);
  };

  const handleEndCall = () => {
    Alert.alert(
      'End Live Class',
      'Are you sure you want to end the live class? All participants will be disconnected.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'End Class', 
          style: 'destructive',
          onPress: () => {
            setIsInCall(false);
            setCallDuration(0);
            setStudentsJoined(0);
            router.back();
          }
        },
      ]
    );
  };

  const handleConferenceJoined = () => {
    console.log('Conference joined successfully');
    // You can add additional logic here like updating database
  };

  const handleConferenceTerminated = () => {
    console.log('Conference terminated');
    setIsInCall(false);
    setCallDuration(0);
    setStudentsJoined(0);
    router.back();
  };

  if (isInCall) {
    return (
      <View style={styles.liveContainer}>
        <View style={styles.liveHeader}>
          <View style={styles.liveInfo}>
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
            <Text style={styles.liveTitle}>{classInfo.name}</Text>
            <Text style={styles.liveDuration}>{formatDuration(callDuration)}</Text>
          </View>
          <View style={styles.participantInfo}>
            <Users size={16} color="#FFFFFF" />
            <Text style={styles.participantCount}>{studentsJoined}</Text>
          </View>
        </View>

        <JitsiMeetComponent
          roomName={roomName}
          displayName={teacherName}
          email="teacher@example.com"
          onConferenceJoined={handleConferenceJoined}
          onConferenceTerminated={handleConferenceTerminated}
        />

        <View style={styles.liveControls}>
          <TouchableOpacity style={styles.endCallButton} onPress={handleEndCall}>
            <Phone size={24} color="#FFFFFF" />
            <Text style={styles.endCallText}>End Class</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <ArrowLeft size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.title}>Start Live Class</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.classCard}>
          <View style={styles.classHeader}>
            <Video size={32} color="#6C63FF" />
            <Text style={styles.className}>{classInfo.name}</Text>
            <Text style={styles.classSubject}>{classInfo.subject} • {classInfo.grade}</Text>
          </View>

          <View style={styles.classDetails}>
            <View style={styles.detailRow}>
              <Clock size={20} color="#6B7280" />
              <Text style={styles.detailText}>Scheduled: {classInfo.time}</Text>
            </View>
            <View style={styles.detailRow}>
              <Users size={20} color="#6B7280" />
              <Text style={styles.detailText}>{classInfo.students} students enrolled</Text>
            </View>
          </View>

          <View style={styles.livePreview}>
            <Text style={styles.previewTitle}>Live Class Features</Text>
            <View style={styles.featuresList}>
              <View style={styles.featureItem}>
                <Video size={16} color="#10B981" />
                <Text style={styles.featureText}>HD Video & Audio</Text>
              </View>
              <View style={styles.featureItem}>
                <Users size={16} color="#10B981" />
                <Text style={styles.featureText}>Interactive Participation</Text>
              </View>
              <View style={styles.featureItem}>
                <Mic size={16} color="#10B981" />
                <Text style={styles.featureText}>Real-time Communication</Text>
              </View>
            </View>
          </View>

          <View style={styles.instructions}>
            <Text style={styles.instructionsTitle}>Before you start:</Text>
            <Text style={styles.instructionText}>
              • Ensure you have a stable internet connection{'\n'}
              • Check your camera and microphone{'\n'}
              • Students will be automatically notified{'\n'}
              • You can share your screen during the class
            </Text>
          </View>

          <TouchableOpacity
            style={[styles.startButton, isLoading && styles.startButtonLoading]}
            onPress={handleStartLiveClass}
            disabled={isLoading}
          >
            {isLoading ? (
              <Text style={styles.startButtonText}>Starting Live Class...</Text>
            ) : (
              <>
                <Video size={20} color="#FFFFFF" />
                <Text style={styles.startButtonText}>Start Live Class</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    marginRight: 16,
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    color: '#1F2937',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  classCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  classHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  className: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    color: '#1F2937',
    textAlign: 'center',
    marginTop: 12,
  },
  classSubject: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#6C63FF',
    marginTop: 4,
  },
  classDetails: {
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginLeft: 12,
  },
  livePreview: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  previewTitle: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#374151',
    marginBottom: 12,
  },
  featuresList: {
    gap: 8,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginLeft: 8,
  },
  instructions: {
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    padding: 16,
    marginBottom: 32,
  },
  instructionsTitle: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#92400E',
    marginBottom: 8,
  },
  instructionText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#92400E',
    lineHeight: 20,
  },
  startButton: {
    backgroundColor: '#EF4444',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  startButtonLoading: {
    backgroundColor: '#9CA3AF',
  },
  startButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-Bold',
  },
  liveContainer: {
    flex: 1,
    backgroundColor: '#000000',
  },
  liveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
  },
  liveInfo: {
    flex: 1,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
    marginRight: 8,
  },
  liveText: {
    color: '#EF4444',
    fontSize: 12,
    fontFamily: 'Inter-Bold',
  },
  liveTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 2,
  },
  liveDuration: {
    color: '#D1D5DB',
    fontSize: 14,
    fontFamily: 'Inter-Regular',
  },
  participantInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  participantCount: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    marginLeft: 4,
  },
  liveControls: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 40 : 20,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  endCallButton: {
    backgroundColor: '#EF4444',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    gap: 8,
  },
  endCallText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
});

export default LiveClass;