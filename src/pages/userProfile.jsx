import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Api from "../api/axios"
const UserProfile = () => {
    const { id } = useParams();
    const [userProfile, setUserProfile] = useState(null);
    const [userPost, setUserPosts] = useState([]);
    const [isfollowing, setIsFollowing] = useState(false);
    const navigate = useNavigate();
    const currentuser = JSON.parse(localStorage.getItem('user'));

    const fetchUserProfile = useCallback(async () => {
        try {
            const res = await Api.get(`/auth/user/${id}`);
            setUserProfile(res.data);
            setIsFollowing(res.data.followers.includes(currentuser?.id));
        } catch (err) {
            console.error(err);
        }
    }, [currentuser?.id, id]);

    const fetchUserPosts = useCallback(async () => {
        try {
            const res = await Api.get(`/posts`);
            const posts = res.data.filter(post => post.user?._id === id);
            setUserPosts(posts);
        } catch (err) {
            console.error(err);
        }
    }, [id]);

    useEffect(() => {
        const initializeProfile = async () => {
            await fetchUserProfile();
            await fetchUserPosts();
        };

        initializeProfile();
    }, [fetchUserProfile, fetchUserPosts]);

    const handlefollow = async () => {
        try {
            await Api.put(`/auth/follow/${id}`);
            fetchUserProfile();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen w-full overflow-x-hidden bg-gray-100">
            {/* nav bar */}
            <nav className="bg-white shadow-md px-4 py-3.5 sm:p-4 flex justify-between items-center gap-2">
                <h1
                    onClick={() => navigate('/home')}
                    className="text-xl sm:text-2xl font-bold text-blue-600 cursor-pointer truncate"
                >
                    Social app
                </h1>
                <button
                    onClick={() => navigate('/home')}
                    className="bg-gray-700 text-white px-3.5 py-2 sm:px-4 rounded-lg hover:bg-gray-800 transition text-sm shrink-0"
                >
                    Back
                </button>
            </nav>

            <div className="max-w-2xl mx-auto mt-4 sm:mt-6 px-3 sm:px-4 pb-8">
                {/* Profile Card */}
                {userProfile && (
                    <div className="bg-white rounded-xl shadow-md p-5 sm:p-8 mb-6">
                        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
                            <div className="flex items-start sm:items-center gap-4 sm:gap-6 min-w-0">
                                {/* Profile Picture */}
                                {userProfile.profile ? (
                                    <img
                                        src={userProfile.profile}
                                        alt="Profile"
                                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-full object-cover shrink-0"
                                    />
                                ) : (
                                    <div className="w-16 h-16 sm:w-20 sm:h-20 bg-blue-500 rounded-full text-white flex justify-center items-center text-2xl sm:text-4xl font-bold shrink-0">
                                        {userProfile.username?.charAt(0).toUpperCase()}
                                    </div>
                                )}

                                <div className="min-w-0">
                                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800 truncate">
                                        {userProfile.username}
                                    </h2>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2 text-gray-500 text-xs sm:text-sm">
                                        <span>👥 {userProfile.followers.length} followers</span>
                                        <span>👤 {userProfile.following.length} following</span>
                                        <span>📝 {userPost.length} posts</span>
                                    </div>
                                </div>
                            </div>

                            {/* Follow Button and this is not show in your profile */}
                            {currentuser.id !== id && (
                                <button
                                    onClick={handlefollow}
                                    className={`w-full sm:w-auto px-5 py-2 rounded-lg font-bold transition text-sm shrink-0 ${isfollowing
                                        ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                        : 'bg-blue-600 text-white hover:bg-blue-700'
                                        }`}
                                >
                                    {isfollowing ? 'Unfollow' : 'Follow'}
                                </button>
                            )}
                        </div>
                    </div>
                )}

                {/* User Posts */}
                <h3 className="text-lg sm:text-xl font-bold text-gray-700 mb-3 sm:mb-4">Posts</h3>
                {userPost.length === 0 ? (
                    <div className="text-center text-gray-500 bg-white rounded-lg shadow-md p-6 text-sm">
                        Empty posts
                    </div>
                ) : (
                    userPost.map((post) => (
                        <div key={post._id || post.id} className="bg-white shadow-md rounded-xl p-4 sm:p-6 mb-4">
                            <div className="flex items-center mb-3">
                                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold mr-3 shrink-0">
                                    {userProfile?.username?.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <p className="font-bold text-gray-800 truncate">
                                        {userProfile?.username}
                                    </p>
                                    <p className="text-gray-500 text-xs sm:text-sm">
                                        {new Date(post.createdAt).toLocaleDateString()}
                                    </p>
                                </div>
                            </div>

                            {/* post content */}
                            <p className="text-gray-700 text-sm sm:text-base wrap-break-word mb-3">
                                {post.description}
                            </p>

                            {/* post image */}
                            {post.image && (
                                <img
                                    src={post.image}
                                    alt="post"
                                    className="w-full rounded-lg mb-3 object-cover max-h-80 sm:max-h-96"
                                />
                            )}

                            {/* Like and Comment count */}
                            <div className="flex items-center gap-4 text-gray-500 text-xs sm:text-sm">
                                <span>👍 {post.likes.length} Likes</span>
                                <span>💬 {post.comments.length} Comments</span>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

export default UserProfile