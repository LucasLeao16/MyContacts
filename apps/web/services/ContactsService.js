import apiClient from "./apiClient";
import ContactMapper from "./mappers/ContactMapper";

const ContactsService = {
  async listContacts(signal, orderBy = "asc") {
    const contacts = await apiClient.get(`/contacts?orderBy=${orderBy}`, {
      signal,
    });
    return contacts.map(ContactMapper.toDomain);
  },

  async getContactById(id, signal) {
    const contact = await apiClient.get(`/contacts/${id}`, { signal });
    return ContactMapper.toDomain(contact);
  },

  createContact(contact) {
    return apiClient.post("/contacts", {
      body: ContactMapper.toPersistence(contact),
    });
  },

  updateContact(id, contact) {
    return apiClient.put(`/contacts/${id}`, {
      body: ContactMapper.toPersistence(contact),
    });
  },

  deleteContact(id) {
    return apiClient.delete(`/contacts/${id}`);
  },
};

export default ContactsService;
