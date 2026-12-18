import React from 'react'
import { useNavigate } from 'react-router-dom'
import { FaBars } from 'react-icons/fa'
import { useAuth } from '../../context/AuthContext'

const Navbar = ({ onMenuClick }) => {
    const { user, logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login', { replace: true })
    }

    return (
        <div className='flex items-center text-white justify-between h-14 bg-teal-700 px-4 sm:px-5 shrink-0'>
            <div className='flex items-center gap-3 min-w-0'>
                <button
                    type='button'
                    className='md:hidden p-2 -ml-2 rounded hover:bg-teal-800'
                    onClick={onMenuClick}
                    aria-label='Open menu'
                >
                    <FaBars />
                </button>
                <p className='truncate'>Welcome {user?.name || ''}</p>
            </div>
            <button className='px-4 py-1 rounded bg-teal-700 hover:bg-teal-800 shrink-0' onClick={handleLogout}>Logout</button>
        </div>
    )
}

export default Navbar
