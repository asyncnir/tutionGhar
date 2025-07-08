import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Platform,
} from 'react-native';
import { Plus, Search, Users, Clock, Video, Settings, Calendar, CreditCard as Edit, Trash2, Play, BookOpen, GraduationCap } from 'lucide-react-native';
import { useRouter } from 'expo-router';

interface ClassItem {
  id: string;
  name: string;
  subject: string;
  grade: string;
  time: string;
  students: number;
  status: 'active' | 'inactive';
  nextClass: string;
  description?: string;
}

const Classes = () => {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Form states
  const [formData, setFormData] = useState({
    name: '',
    subject: '',
    grade: '',
    time: '',
    description: '',
  });

  const [classes, setClasses] = useState<ClassItem[]>([
    {
      id: '1',
      name: 'Mathematics Grade 10',
      subject: 'Mathematics',
      grade: 'Grade 10',
      time: '10:00 AM - 11:30 AM',
      students: 25,
      status: 'active',
      nextClass: '2025-01-15',
      description: 'Advanced mathematics covering algebra, geometry, and trigonometry',
    },
    {
      id: '2',
      name: 'English Literature',
      subject: 'English',
      grade: 'Grade 9',
      time: '2:00 PM - 3:30 PM',
      students: 18,
      status: 'active',
      nextClass: '2025-01-15',
      description: 'Literature analysis and creative writing',
    },
    {
      id: '3',
      name: 'Physics Fundamentals',
      subject: 'Physics',
      grade: 'Grade 8',
      time: '4:00 PM - 5:30 PM',
      students: 22,
      status: 'active',
      nextClass: '2025-01-16',
      description: 'Basic physics concepts and practical applications',
    },
    {
      id: '4',
      name: 'Chemistry Lab',
      subject: 'Chemistry',
      grade: 'Grade 11',
      time: '9:00 AM - 10:30 AM',
      students: 15,
      status: 'inactive',
      nextClass: '2025-01-17',
      description: 'Hands-on chemistry experiments and theory',
    },
  ]);

  const filteredClasses = classes.filter(classItem =>
    classItem.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    classItem.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    classItem.grade.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      name: '',
      subject: '',
      grade: '',
      time: '',
      description: '',
    });
    setSelectedClass(null);
    setIsEditMode(false);
  };

  const handleCreateClass = () => {
    if (!formData.name || !formData.subject || !formData.grade || !formData.time) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const newClass: ClassItem = {
      id: (classes.length + 1).toString(),
      name: formData.name,
      subject: formData.subject,
      grade: formData.grade,
      time: formData.time,
      students: 0,
      status: 'active',
      nextClass: new Date().toISOString().split('T')[0],
      description: formData.description,
    };

    setClasses([...classes, newClass]);
    resetForm();
    setIsCreateModalVisible(false);
    Alert.alert('Success', 'Class created successfully!');
  };

  const handleEditClass = (classItem: ClassItem) => {
    setSelectedClass(classItem);
    setFormData({
      name: classItem.name,
      subject: classItem.subject,
      grade: classItem.grade,
      time: classItem.time,
      description: classItem.description || '',
    });
    setIsEditMode(true);
    setIsCreateModalVisible(true);
  };

  const handleUpdateClass = () => {
    if (!selectedClass) return;

    const updatedClasses = classes.map(classItem =>
      classItem.id === selectedClass.id
        ? {
            ...classItem,
            name: formData.name,
            subject: formData.subject,
            grade: formData.grade,
            time: formData.time,
            description: formData.description,
          }
        : classItem
    );

    setClasses(updatedClasses);
    resetForm();
    setIsCreateModalVisible(false);
    Alert.alert('Success', 'Class updated successfully!');
  };

  const handleStartLiveClass = (classItem: ClassItem) => {
    // Navigate to live class screen with class details
    router.push({
      pathname: '/live-class',
      params: {
        classId: classItem.id,
        className: classItem.name,
        subject: classItem.subject,
        grade: classItem.grade,
        students: classItem.students.toString(),
        time: classItem.time,
      },
    });
  };

  const handleDeleteClass = (classId: string) => {
    Alert.alert(
      'Delete Class',
      'Are you sure you want to delete this class? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {
          setClasses(classes.filter(c => c.id !== classId));
          Alert.alert('Success', 'Class deleted successfully!');
        }},
      ]
    );
  };

  const toggleClassStatus = (classId: string) => {
    const updatedClasses = classes.map(classItem =>
      classItem.id === classId
        ? { ...classItem, status: classItem.status === 'active' ? 'inactive' : 'active' }
        : classItem
    );
    setClasses(updatedClasses);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Classes</Text>
        <TouchableOpacity
          style={styles.createButton}
          onPress={() => setIsCreateModalVisible(true)}
        >
          <Plus size={20} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color="#6B7280" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search classes..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <GraduationCap size={24} color="#6C63FF" />
            <Text style={styles.statValue}>{classes.length}</Text>
            <Text style={styles.statLabel}>Total Classes</Text>
          </View>
          <View style={styles.statCard}>
            <Users size={24} color="#10B981" />
            <Text style={styles.statValue}>{classes.reduce((sum, c) => sum + c.students, 0)}</Text>
            <Text style={styles.statLabel}>Total Students</Text>
          </View>
          <View style={styles.statCard}>
            <BookOpen size={24} color="#FFAA00" />
            <Text style={styles.statValue}>{classes.filter(c => c.status === 'active').length}</Text>
            <Text style={styles.statLabel}>Active Classes</Text>
          </View>
        </View>

        <View style={styles.classesGrid}>
          {filteredClasses.map((classItem) => (
            <View key={classItem.id} style={styles.classCard}>
              <View style={styles.classHeader}>
                <View style={styles.classInfo}>
                  <Text style={styles.className}>{classItem.name}</Text>
                  <Text style={styles.classSubject}>{classItem.subject}</Text>
                  <Text style={styles.classGrade}>{classItem.grade}</Text>
                  {classItem.description && (
                    <Text style={styles.classDescription}>{classItem.description}</Text>
                  )}
                </View>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: classItem.status === 'active' ? '#10B981' : '#6B7280' }
                ]}>
                  <Text style={styles.statusText}>
                    {classItem.status === 'active' ? 'Active' : 'Inactive'}
                  </Text>
                </View>
              </View>

              <View style={styles.classDetails}>
                <View style={styles.detailRow}>
                  <Clock size={16} color="#6B7280" />
                  <Text style={styles.detailText}>{classItem.time}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Users size={16} color="#6B7280" />
                  <Text style={styles.detailText}>{classItem.students} students</Text>
                </View>
                <View style={styles.detailRow}>
                  <Calendar size={16} color="#6B7280" />
                  <Text style={styles.detailText}>Next: {classItem.nextClass}</Text>
                </View>
              </View>

              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.liveButton}
                  onPress={() => handleStartLiveClass(classItem)}
                >
                  <Video size={16} color="#FFFFFF" />
                  <Text style={styles.liveButtonText}>Go Live</Text>
                </TouchableOpacity>
                
                <View style={styles.secondaryActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEditClass(classItem)}
                  >
                    <Edit size={16} color="#6C63FF" />
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => toggleClassStatus(classItem.id)}
                  >
                    <Settings size={16} color="#FFAA00" />
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDeleteClass(classItem.id)}
                  >
                    <Trash2 size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>

        {filteredClasses.length === 0 && (
          <View style={styles.emptyState}>
            <GraduationCap size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No classes found</Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery ? 'Try adjusting your search terms' : 'Create your first class to get started'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Create/Edit Class Modal */}
      <Modal
        visible={isCreateModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => {
          resetForm();
          setIsCreateModalVisible(false);
        }}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              {isEditMode ? 'Edit Class' : 'Create New Class'}
            </Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                resetForm();
                setIsCreateModalVisible(false);
              }}
            >
              <Text style={styles.closeButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.modalContent}>
            <View style={styles.formGroup}>
              <Text style={styles.label}>Class Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Mathematics Grade 10"
                value={formData.name}
                onChangeText={(text) => setFormData({...formData, name: text})}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Subject *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Mathematics"
                value={formData.subject}
                onChangeText={(text) => setFormData({...formData, subject: text})}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Grade *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Grade 10"
                value={formData.grade}
                onChangeText={(text) => setFormData({...formData, grade: text})}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Time Schedule *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., 10:00 AM - 11:30 AM"
                value={formData.time}
                onChangeText={(text) => setFormData({...formData, time: text})}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Brief description about the class..."
                value={formData.description}
                onChangeText={(text) => setFormData({...formData, description: text})}
                multiline
                numberOfLines={3}
              />
            </View>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={isEditMode ? handleUpdateClass : handleCreateClass}
            >
              <Text style={styles.submitButtonText}>
                {isEditMode ? 'Update Class' : 'Create Class'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 28,
    fontFamily: 'Poppins-Bold',
    color: '#1F2937',
  },
  createButton: {
    backgroundColor: '#6C63FF',
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#6C63FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#1F2937',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    flex: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statValue: {
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    color: '#1F2937',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#6B7280',
    marginTop: 4,
  },
  classesGrid: {
    gap: 16,
  },
  classCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  classHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  classInfo: {
    flex: 1,
    marginRight: 12,
  },
  className: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  classSubject: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6C63FF',
    marginBottom: 2,
  },
  classGrade: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginBottom: 8,
  },
  classDescription: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    lineHeight: 16,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
  },
  classDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginLeft: 8,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  liveButton: {
    backgroundColor: '#EF4444',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    gap: 8,
  },
  liveButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
  secondaryActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    backgroundColor: '#F3F4F6',
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    color: '#6B7280',
    marginTop: 16,
  },
  emptySubtitle: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    textAlign: 'center',
    marginTop: 8,
    paddingHorizontal: 32,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 60 : 40,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  modalTitle: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    color: '#1F2937',
  },
  closeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  closeButtonText: {
    fontSize: 16,
    fontFamily: 'Inter-Medium',
    color: '#6C63FF',
  },
  modalContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    color: '#1F2937',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#6C63FF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 40,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter-SemiBold',
  },
});

export default Classes;