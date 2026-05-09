import { useEffect, useState } from 'react';
import { postsAPI } from './services/api';

function App() {
    const [posts, setPosts] = useState([]);

    useEffect(() => {
        postsAPI.getAll()
            .then(data => {
                console.log("API RESPONSE:", data);
                setPosts(data.posts || data); // supports both formats
            })
            .catch(err => {
                console.error("API ERROR:", err.message);
            });
    }, []);

    return (
        <div style={{ padding: 20 }}>
            <h1>Posts</h1>

            {posts.map((post) => (
                <div key={post._id || post.id}>
                    <h3>{post.title}</h3>
                    <p>{post.content}</p>
                </div>
            ))}
        </div>
    );
}

export default App;