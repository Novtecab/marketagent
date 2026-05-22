import { addLead } from './firebase';

export const syncLeadData = async (leadData: any) => {
  try {
    await addLead(leadData);
    return { success: true };
  } catch (error) {
    console.error("Error syncing lead:", error);
    return { success: false, error };
  }
};
