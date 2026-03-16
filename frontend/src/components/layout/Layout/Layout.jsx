import Sidebar from '../Sidebar/Sidebar'
import Header from '../Header/Header'
import styles from './Layout.module.css'

function Layout({ children }) {
  return (
    <div className={styles.wrapper}>
      <Sidebar />
      <div className={styles.main}>
        <Header />
        <main className={styles.conteudo}>
          {children}
        </main>
      </div>
    </div>
  )
}

export default Layout