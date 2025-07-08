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
import { Plus, Search, Users, Phone, Mail, GraduationCap, Calendar, CreditCard as Edit, Trash2, UserPlus, Copy, Share } from 'lucide-react-native';

interface Student {
  id: string;
  name: string;
  email: string;
  phone: string;
  grade: string;
  classes: string[];
  joinDate: string;
  status: 'active' | 'inactive';
  guardianName?: string;
  guardianPhone?: string;
}

const Students = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isInviteModalVisible, setIsInviteModalVisible] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    grade: '',
    guardianName: '',
    guardianPhone: '',
  });

  const [students, setStudents] = useState<Student[]>([
    {
      id: '1',
      name: 'Aarav Sharma',
      email: 'aarav.sharma@example.com',
      phone: '+977-9841234567',
      grade: 'Grade 10',
      classes: ['Mathematics Grade 10', 'English Literature'],
      joinDate: '2024-12-01',
      status: 'active',
      guardianName: 'Rajesh Sharma',
      guardianPhone: '+977-9841234568',
    },
    {
      id: '2',
      name: 'Priya Patel',
      email: 'priya.patel@example.com',
      phone: '+977-9841234569',
      grade: 'Grade 9',
      classes: ['English Literature', 'Physics Fundamentals'],
      joinDate: '2024-11-15',
      status: 'active',
      guardianName: 'Suresh Patel',
      guardianPhone: '+977-9841234570',
    },
    {
      id: '3',
      name: 'Rohit Kumar',
      email: 'rohit.kumar@example.com',
      phone: '+977-9841234571',
      grade: 'Grade 8',
      classes: ['Physics Fundamentals'],
      joinDate: '2024-11-20',
      status: 'active',
      guardianName: 'Manoj Kumar',
      guardianPhone: '+977-9841234572',
    },
    {
      id: '4',
      name: 'Sita Thapa',
      email: 'sita.thapa@example.com',
      phone: '+977-9841234573',
      grade: 'Grade 11',
      classes: ['Chemistry Lab'],
      joinDate: '2024-10-10',
      status: 'inactive',
      guardianName: 'Krishna Thapa',
      guardianPhone: '+977-9841234574',
    },
  ]);

  const filteredStudents = students.filter(student =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.phone.includes(searchQuery) ||
    student.grade.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      grade: '',
      guardianName: '',
      guardianPhone: '',
    });
    setSelectedStudent(null);
    setIsEditMode(false);
  };

  const handleCreateStudent = () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.grade) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const newStudent: Student = {
      id: (students.length + 1).toString(),
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      grade: formData.grade,
      classes: [],
      joinDate: new Date().toISOString().split('T')[0],
      status: 'active',
      guardianName: formData.guardianName,
      guardianPhone: formData.guardianPhone,
    };

    setStudents([...students, newStudent]);
    resetForm();
    setIsCreateModalVisible(false);
    Alert.alert('Success', 'Student added successfully!');
  };

  const handleEditStudent = (student: Student) => {
    setSelectedStudent(student);
    setFormData({
      name: student.name,
      email: student.email,
      phone: student.phone,
      grade: student.grade,
      guardianName: student.guardianName || '',
      guardianPhone: student.guardianPhone || '',
    });
    setIsEditMode(true);
    setIsCreateModalVisible(true);
  };

  const handleUpdateStudent = () => {
    if (!selectedStudent) return;

    const updatedStudents = students.map(student =>
      student.id === selectedStudent.id
        ? {
            ...student,
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            grade: formData.grade,
            guardianName: formData.guardianName,
            guardianPhone: formData.guardianPhone,
          }
        : student
    );

    setStudents(updatedStudents);
    resetForm();
    setIsCreateModalVisible(false);
    Alert.alert('Success', 'Student updated successfully!');
  };

  const handleDeleteStudent = (studentId: string) => {
    Alert.alert(
      'Delete Student',
      'Are you sure you want to remove this student? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => {
          setStudents(students.filter(s => s.id !== studentId));
          Alert.alert('Success', 'Student removed successfully!');
        }},
      ]
    );
  };

  const toggleStudentStatus = (studentId: string) => {
    const updatedStudents = students.map(student =>
      student.id === studentId
        ? { ...student, status: student.status === 'active' ? 'inactive' : 'active' }
        : student
    );
    setStudents(updatedStudents);
  };

  const generateInviteCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const handleInviteStudent = () => {
    const inviteCode = generateInviteCode();
    const inviteLink = `https://tutionghar.app/join/${inviteCode}`;
    
    Alert.alert(
      'Invite Student',
      `Invite Code: ${inviteCode}\nInvite Link: ${inviteLink}`,
      [
        { text: 'Copy Code', onPress: () => {
          // In a real app, you would copy to clipboard
          Alert.alert('Copied!', 'Invite code copied to clipboard');
        }},
        { text: 'Share Link', onPress: () => {
          // In a real app, you would use sharing API
          Alert.alert('Share', 'Opening share dialog...');
        }},
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Students</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.inviteButton}
            onPress={() => setIsInviteModalVisible(true)}
          >
            <UserPlus size={18} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setIsCreateModalVisible(true)}
          >
            <Plus size={20} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Search size={20} color="#6B7280" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search students..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Users size={24} color="#6C63FF" />
            <Text style={styles.statValue}>{students.length}</Text>
            <Text style={styles.statLabel}>Total Students</Text>
          </View>
          <View style={styles.statCard}>
            <GraduationCap size={24} color="#10B981" />
            <Text style={styles.statValue}>{students.filter(s => s.status === 'active').length}</Text>
            <Text style={styles.statLabel}>Active Students</Text>
          </View>
          <View style={styles.statCard}>
            <Calendar size={24} color="#FFAA00" />
            <Text style={styles.statValue}>{students.filter(s => s.joinDate.includes('2025-01')).length}</Text>
            <Text style={styles.statLabel}>New This Month</Text>
          </View>
        </View>

        <View style={styles.studentsGrid}>
          {filteredStudents.map((student) => (
            <View key={student.id} style={styles.studentCard}>
              <View style={styles.studentHeader}>
                <View style={styles.studentInfo}>
                  <Text style={styles.studentName}>{student.name}</Text>
                  <Text style={styles.studentGrade}>{student.grade}</Text>
                  <View style={styles.contactInfo}>
                    <Mail size={14} color="#6B7280" />
                    <Text style={styles.contactText}>{student.email}</Text>
                  </View>
                  <View style={styles.contactInfo}>
                    <Phone size={14} color="#6B7280" />
                    <Text style={styles.contactText}>{student.phone}</Text>
                  </View>
                </View>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: student.status === 'active' ? '#10B981' : '#6B7280' }
                ]}>
                  <Text style={styles.statusText}>
                    {student.status === 'active' ? 'Active' : 'Inactive'}
                  </Text>
                </View>
              </View>

              <View style={styles.classesContainer}>
                <Text style={styles.classesLabel}>Enrolled Classes:</Text>
                <View style={styles.classesChips}>
                  {student.classes.length > 0 ? (
                    student.classes.map((className, index) => (
                      <View key={index} style={styles.classChip}>
                        <Text style={styles.classChipText}>{className}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.noClassesText}>No classes enrolled</Text>
                  )}
                </View>
              </View>

              {student.guardianName && (
                <View style={styles.guardianInfo}>
                  <Text style={styles.guardianLabel}>Guardian:</Text>
                  <Text style={styles.guardianName}>{student.guardianName}</Text>
                  <Text style={styles.guardianPhone}>{student.guardianPhone}</Text>
                </View>
              )}

              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.primaryAction}
                  onPress={() => toggleStudentStatus(student.id)}
                >
                  <Text style={styles.primaryActionText}>
                    {student.status === 'active' ? 'Deactivate' : 'Activate'}
                  </Text>
                </TouchableOpacity>
                
                <View style={styles.secondaryActions}>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEditStudent(student)}
                  >
                    <Edit size={16} color="#6C63FF" />
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDeleteStudent(student.id)}
                  >
                    <Trash2 size={16} color="#EF4444" />
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))}
        </View>

        {filteredStudents.length === 0 && (
          <View style={styles.emptyState}>
            <Users size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No students found</Text>
            <Text style={styles.emptySubtitle}>
              {searchQuery ? 'Try adjusting your search terms' : 'Add your first student to get started'}
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Create/Edit Student Modal */}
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
              {isEditMode ? 'Edit Student' : 'Add New Student'}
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
              <Text style={styles.label}>Student Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter student name"
                value={formData.name}
                onChangeText={(text) => setFormData({...formData, name: text})}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Email *</Text>
              <TextInput
                style={styles.input}
                placeholder="student@example.com"
                value={formData.email}
                onChangeText={(text) => setFormData({...formData, email: text})}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Phone Number *</Text>
              <TextInput
                style={styles.input}
                placeholder="+977-9841234567"
                value={formData.phone}
                onChangeText={(text) => setFormData({...formData, phone: text})}
                keyboardType="phone-pad"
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
              <Text style={styles.label}>Guardian Name</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter guardian name"
                value={formData.guardianName}
                onChangeText={(text) => setFormData({...formData, guardianName: text})}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Guardian Phone</Text>
              <TextInput
                style={styles.input}
                placeholder="+977-9841234567"
                value={formData.guardianPhone}
                onChangeText={(text) => setFormData({...formData, guardianPhone: text})}
                keyboardType="phone-pad"
              />
            </View>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={isEditMode ? handleUpdateStudent : handleCreateStudent}
            >
              <Text style={styles.submitButtonText}>
                {isEditMode ? 'Update Student' : 'Add Student'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>

      {/* Invite Student Modal */}
      <Modal
        visible={isInviteModalVisible}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setIsInviteModalVisible(false)}
      >
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Invite Student</Text>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setIsInviteModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.inviteContent}>
            <View style={styles.inviteOption}>
              <UserPlus size={32} color="#6C63FF" />
              <Text style={styles.inviteTitle}>Generate Invite Code</Text>
              <Text style={styles.inviteDescription}>
                Generate a unique code that students can use to join your tuition center
              </Text>
              <TouchableOpacity
                style={styles.inviteButton}
                onPress={handleInviteStudent}
              >
                <Text style={styles.inviteButtonText}>Generate Code</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inviteOption}>
              <Share size={32} color="#10B981" />
              <Text style={styles.inviteTitle}>Share Invite Link</Text>
              <Text style={styles.inviteDescription}>
                Share a direct link via WhatsApp, SMS, or other messaging apps
              </Text>
              <TouchableOpacity
                style={[styles.inviteButton, { backgroundColor: '#10B981' }]}
                onPress={handleInviteStudent}
              >
                <Text style={styles.inviteButtonText}>Share Link</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inviteOption}>
              <Copy size={32} color="#FFAA00" />
              <Text style={styles.inviteTitle}>Manual Entry</Text>
              <Text style={styles.inviteDescription}>
                Add students manually by entering their details directly
              </Text>
              <TouchableOpacity
                style={[styles.inviteButton, { backgroundColor: '#FFAA00' }]}
                onPress={() => {
                  setIsInviteModalVisible(false);
                  setIsCreateModalVisible(true);
                }}
              >
                <Text style={styles.inviteButtonText}>Add Manually</Text>
              </TouchableOpacity>
            </View>
          </View>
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
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  inviteButton: {
    backgroundColor: '#10B981',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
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
  studentsGrid: {
    gap: 16,
  },
  studentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  studentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  studentInfo: {
    flex: 1,
    marginRight: 12,
  },
  studentName: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: '#1F2937',
    marginBottom: 4,
  },
  studentGrade: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#6C63FF',
    marginBottom: 8,
  },
  contactInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  contactText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    marginLeft: 6,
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
  classesContainer: {
    marginBottom: 16,
  },
  classesLabel: {
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
    color: '#374151',
    marginBottom: 8,
  },
  classesChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  classChip: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  classChipText: {
    fontSize: 12,
    fontFamily: 'Inter-Medium',
    color: '#6C63FF',
  },
  noClassesText: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
  guardianInfo: {
    backgroundColor: '#F9FAFB',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  guardianLabel: {
    fontSize: 12,
    fontFamily: 'Inter-SemiBold',
    color: '#6B7280',
    marginBottom: 4,
  },
  guardianName: {
    fontSize: 14,
    fontFamily: 'Inter-Medium',
    color: '#1F2937',
  },
  guardianPhone: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  primaryAction: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  primaryActionText: {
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
  inviteContent: {
    flex: 1,
    padding: 20,
  },
  inviteOption: {
    backgroundColor: '#F9FAFB',
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 20,
  },
  inviteTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    color: '#1F2937',
    marginTop: 16,
    marginBottom: 8,
  },
  inviteDescription: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 20,
  },
  inviteButton: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  inviteButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Inter-SemiBold',
  },
});

export default Students;