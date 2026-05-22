import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, addDoc, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId); 
export const auth = getAuth();

export const addLead = async (lead: object) => {
    return await addDoc(collection(db, 'leads'), lead);
};

export const getAgentHistory = async (agentId: string): Promise<{date: string, successRate: number, id: string}[]> => {
    const q = query(
        collection(db, 'agentHistory'),
        where('agentId', '==', agentId),
        orderBy('date', 'desc'),
        limit(30)
    );
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {id: doc.id, date: data.date, successRate: data.successRate};
    });
};
