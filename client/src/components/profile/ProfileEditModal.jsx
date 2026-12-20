import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Phone, Save, User } from 'lucide-react';
import { Button, Input, Modal, Select } from '../ui';
import * as authService from '../../services/authService';

const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: z.string().optional(),
  collegeId: z.string().min(1, 'Select college'),
  hostelId: z.string().min(1, 'Select hostel'),
  roomNumber: z.string().optional(),
});

export default function ProfileEditModal({
  isOpen,
  onClose,
  user,
  saving,
  onSave,
}) {
  const [cities, setCities] = useState([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [colleges, setColleges] = useState([]);
  const [hostels, setHostels] = useState([]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
      collegeId: user?.collegeId?._id || '',
      hostelId: user?.hostelId?._id || '',
      roomNumber: user?.roomNumber || '',
    },
  });

  useEffect(() => {
    if (isOpen) {
      reset({
        name: user?.name || '',
        phone: user?.phone || '',
        collegeId: user?.collegeId?._id || '',
        hostelId: user?.hostelId?._id || '',
        roomNumber: user?.roomNumber || '',
      });
    }
  }, [isOpen, user, reset]);

  useEffect(() => {
    if (!isOpen) return;
    authService.getCities().then((c) => setCities(c || [])).catch(() => {});
    authService.getCollegesByCity(selectedCity).then((c) => setColleges(c || [])).catch(() => {});
  }, [isOpen, selectedCity]);

  const selectedCollegeId = watch('collegeId');
  useEffect(() => {
    if (isOpen && selectedCollegeId) {
      authService.getHostelsByCollege(selectedCollegeId).then((h) => setHostels(h || [])).catch(() => {});
    }
  }, [isOpen, selectedCollegeId]);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Edit Profile Details"
      description="Update your personal details, Swiggy service city, college, hostel, and room number."
      size="md"
    >
      <form onSubmit={handleSubmit(onSave)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Full Name"
            leftIcon={User}
            error={errors.name?.message}
            {...register('name')}
          />
          <Input
            label="Phone Number"
            leftIcon={Phone}
            placeholder="9876543210"
            {...register('phone')}
          />
        </div>

        <Select
          label="Swiggy Service City"
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
        >
          <option value="">All Swiggy Cities ({cities.length})</option>
          {cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </Select>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="College" error={errors.collegeId?.message} {...register('collegeId')}>
            <option value="">Select college</option>
            {colleges.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.city})
              </option>
            ))}
          </Select>
          <Select label="Hostel" error={errors.hostelId?.message} {...register('hostelId')}>
            <option value="">Select hostel</option>
            {hostels.map((h) => (
              <option key={h._id} value={h._id}>
                {h.name}
              </option>
            ))}
          </Select>
        </div>

        <Input label="Room Number" placeholder="204" {...register('roomNumber')} />

        <div className="flex justify-end gap-2.5 border-t border-[#F0E5DE] pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" leftIcon={Save} loading={saving}>
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
}
