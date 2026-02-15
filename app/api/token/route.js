import { StreamClient } from "@stream-io/node-sdk";


const apiKey = process.env.STREAM_API_KEY || "t4psfk8xn5mp" ;
const apiSecret = process.env.STREAM_API_SECRET || "cuhc6zd9ubk8stdjjwwrzj6fkns7zct39e3kheymwb2uhe3wxtdh252mkaqjgkqz" ;

export async function POST(request) {
    try {
        const {userId} = await request.json();
        if(!apiKey || !apiSecret){
            return Response.json({error:"API key and secret are required"}, {status:500});
        }
        const serverClient = new StreamClient(apiKey, apiSecret);

        const newUser = {
            id: userId,
            role:"admin",
            name: userId
        };

        await serverClient.upsertUsers([newUser]);

        const now = Math.floor(Date.now() / 1000);

        const validity = 60 * 60 * 24; // 24 hours

        const token = serverClient.generateUserToken({
            user_id:userId,
            validity_in_seconds:validity,
            iat:now - 60, // Issued at time (1 minute ago to account for clock skew)
        });

        return Response.json({token})


    } catch (error) {

        console.log(error)
        console.error("Error generating token:", error);
        return Response.json({error:"Failed to generate token"}, {status:500});
        
    }

}