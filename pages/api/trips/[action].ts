import { NextApiRequest, NextApiResponse } from 'next';
import { firebaseTripService } from '../../../services/firebase-trip-service';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { action } = req.query;
  const { userId, tripId, tripData, userName, userEmail, sensitivities } = req.body;

  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  try {
    switch (action) {
      case 'save':
        if (!tripData) {
          return res.status(400).json({ error: 'Trip data is required' });
        }
        await firebaseTripService.saveUserTrip(userId, tripData, userName, userEmail, sensitivities);
        res.status(200).json({ success: true, message: 'Trip saved successfully' });
        break;

      case 'load':
        if (!tripId) {
          return res.status(400).json({ error: 'Trip ID is required' });
        }
        const loadedTripData = await firebaseTripService.getUserTrip(userId, tripId);
        res.status(200).json({ tripData: loadedTripData });
        break;

      case 'list':
        const trips = await firebaseTripService.getUserTrips(userId);
        res.status(200).json({ trips });
        break;

      case 'update-auth':
        await firebaseTripService.updateUserAuth(userId, userName, userEmail, sensitivities);
        res.status(200).json({ success: true, message: 'User auth updated successfully' });
        break;

      default:
        res.status(400).json({ error: 'Invalid action' });
    }
  } catch (error) {
    console.error(`Error in trip ${action}:`, error);
    res.status(500).json({ error: `Failed to ${action} trip` });
  }
}