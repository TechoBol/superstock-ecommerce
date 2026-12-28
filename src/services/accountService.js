import { api } from "@/api/client";
import { mocked } from "@/api/config";
import * as mock from "@/mocks/api/account";

export const updateProfile = (changes) => (mocked("account") ? mock.updateProfile(changes) : api.put("/store/me", changes));

export const changePassword = (data) =>
  mocked("account") ? mock.changePassword(data) : api.put("/store/me/password", data);

const resource = (path, m) => ({
  list: () => (mocked("account") ? m.list() : api.get(path)),
  save: (row) => (mocked("account") ? m.save(row) : row.id ? api.put(`${path}/${row.id}`, row) : api.post(path, row)),
  remove: (id) => (mocked("account") ? m.remove(id) : api.delete(`${path}/${id}`)),
  setMain: (id) => (mocked("account") ? m.setMain(id) : api.post(`${path}/${id}/main`)),
});

export const addressService = resource("/store/me/addresses", mock.addresses);
export const billingService = resource("/store/me/billing", mock.billingProfiles);

export const listDevices = () => (mocked("account") ? mock.listDevices() : api.get("/store/me/devices"));
export const revokeDevice = (id) => (mocked("account") ? mock.revokeDevice(id) : api.delete(`/store/me/devices/${id}`));

export const getNotificationPrefs = () =>
  mocked("account") ? mock.getNotificationPrefs() : api.get("/store/me/notifications");
export const setNotificationPref = (id, on) =>
  mocked("account") ? mock.setNotificationPref(id, on) : api.patch("/store/me/notifications", { id, on });

export const requestAccountDeletion = () =>
  mocked("account") ? mock.requestAccountDeletion() : api.post("/store/me/delete-request");
