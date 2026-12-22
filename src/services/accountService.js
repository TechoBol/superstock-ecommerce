import { api } from "@/api/client";
import { USE_MOCKS } from "@/api/config";
import * as mock from "@/mocks/api/account";

export const updateProfile = (changes) => (USE_MOCKS ? mock.updateProfile(changes) : api.put("/store/me", changes));

export const changePassword = (data) =>
  USE_MOCKS ? mock.changePassword(data) : api.put("/store/me/password", data);

const resource = (path, m) => ({
  list: () => (USE_MOCKS ? m.list() : api.get(path)),
  save: (row) => (USE_MOCKS ? m.save(row) : row.id ? api.put(`${path}/${row.id}`, row) : api.post(path, row)),
  remove: (id) => (USE_MOCKS ? m.remove(id) : api.delete(`${path}/${id}`)),
  setMain: (id) => (USE_MOCKS ? m.setMain(id) : api.post(`${path}/${id}/main`)),
});

export const addressService = resource("/store/me/addresses", mock.addresses);
export const billingService = resource("/store/me/billing", mock.billingProfiles);

export const listDevices = () => (USE_MOCKS ? mock.listDevices() : api.get("/store/me/devices"));
export const revokeDevice = (id) => (USE_MOCKS ? mock.revokeDevice(id) : api.delete(`/store/me/devices/${id}`));

export const getNotificationPrefs = () =>
  USE_MOCKS ? mock.getNotificationPrefs() : api.get("/store/me/notifications");
export const setNotificationPref = (id, on) =>
  USE_MOCKS ? mock.setNotificationPref(id, on) : api.patch("/store/me/notifications", { id, on });

export const requestAccountDeletion = () =>
  USE_MOCKS ? mock.requestAccountDeletion() : api.post("/store/me/delete-request");
