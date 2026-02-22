import { signal } from '@angular/core';

const getInitialUser = () => {
  const savedUser = localStorage.getItem('user');
  if (savedUser) {
    try {
      const user = JSON.parse(savedUser);
      return {
        id: user._id || user.id || '',
        name: user.name || '',
        email: user.email || '',
        role: user.role || '',
      };
    } catch (e) {
      return { id: '', name: '', email: '', role: '' };
    }
  }
  return { id: '', name: '', email: '', role: '' };
};

export const userStore = signal(getInitialUser());

export const addUser = ({ id, name, email, role }: any) => {
  const user = { id, name, email, role };
  userStore.set(user);
  localStorage.setItem('user', JSON.stringify({ _id: id, name, email, role }));
};

export const removeUser = () => {
  userStore.set({ id: '', name: '', email: '', role: '' });
  localStorage.removeItem('user');
};
