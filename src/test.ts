import { eq } from 'drizzle-orm';
import { db } from './db';
import { cart, favorites } from './db/schema';
import { getUsersWithFavorites } from './getUsers';
import { createUser, getUsers, updateUser, deleteUser, 
    createProduct, getProducts, updateProduct, deleteProduct,
    addToFavorites, getUserFavorites, removeFromFavorites, getFavorites, 
    addToCart, getUserCart, removeFromCart, getCart } from './index';

async function TestAll() {

    let testUser1, testProduct1, testUser2, testProduct2

    testUser1 = await createUser("Иван Петров", "ivan1@gmail.com", new Date("1996-05-15"));
    testUser2 = await createUser("Мария Иванова", "maria1@gmail.com", new Date("1999-08-20"));
    console.log('ID пользователей:', testUser1.id, testUser2.id);

    const allUsers = await getUsers();
    console.log('Всего пользователей:', allUsers.length);


    testProduct1 = await createProduct("Tshirt.jpg", "Футболка", "Крутая футболка");
    testProduct2 = await createProduct("pants.jpg", "Штаны", "Крутые штаны");
    console.log('ID товаров:', testProduct1.id, testProduct2.id);

    const allProducts = await getProducts();
    console.log('Всего товаров:', allProducts.length);


    await addToFavorites(testUser1.id, testProduct1.id);
    await addToFavorites(testUser1.id, testProduct2.id);
    await addToFavorites(testUser2.id, testProduct1.id);
    console.log('Добавлено в избранное!');

    const user1Favorites = await getUserFavorites(testUser1.id);
    console.log('Избранное пользователя', testUser1.name + ':', user1Favorites.length, 'товар/ов');

    const allFavorites = await getFavorites();
    console.log('Всего товаров у людей в избранном:', allFavorites.length);


    await addToCart(testUser1.id, testProduct1.id, 2);
    await addToCart(testUser1.id, testProduct2.id, 1);
    await addToCart(testUser2.id, testProduct1.id, 3);
    console.log('Добавлено в корзину!');

    const user1Cart = await getUserCart(testUser1.id);
    console.log('Корзина пользователя', testUser1.name + ':', user1Cart.length, 'товаров');

    const allCart = await getCart();
    console.log('Всего товаров у людей в корзине:', allCart.length);


    const usersWithFavorites = await getUsersWithFavorites();
    usersWithFavorites.forEach((user, index) => {
        if (user.favorites.length > 0) {
            console.log(`${index + 1}. ${user.name}`);
            console.log(`Избранных товаров: ${user.favorites.length}`);
            
            user.favorites.forEach(fav => {
                console.log(`Товар: ${fav.product.title}`);
                console.log(`ID: ${fav.product.id}`);
                console.log(`Описание: ${fav.product.description}`);
                console.log(`Добавлен: ${fav.addedAt}`);
            });
            console.log()
        }
    });
    const usersWithoutFavorites = usersWithFavorites.filter(user => user.favorites.length === 0);
    if (usersWithoutFavorites.length > 0){
        console.log('Пользователи без избранного:');
        usersWithoutFavorites.forEach(user => {
            console.log(`${user.name}`);
        });
}

const updatedUser = await updateUser(testUser1.id, { 
    name: "Иван Обновленный",
    email: "ivan.updated@gmail.com"
    });
    console.log('Пользователь обновлен!');

    const updatedProduct = await updateProduct(testProduct1.id, { 
        title: "Джинсы обновленные",
        description: "Супер новые крутые джинсы"
    });
    console.log('Товар обновлен!');


    await removeFromFavorites(testUser1.id, testProduct1.id);
    console.log('Удалено из избранного!');

    await removeFromCart(testUser1.id, testProduct1.id);
    console.log('Удалено из корзины!');

    // const deletedUser = await deleteUser(testUser2.id);
    // console.log('Пользователь удален!', deletedUser.name);

    // const deletedProduct = await deleteProduct(testProduct2.id);
    // console.log('Товар удален!', deletedProduct.title);

    await removeFromCart(testUser2.id, testProduct1.id);
    await removeFromFavorites(testUser2.id, testProduct1.id); 
    const deletedUser = await deleteUser(testUser2.id);
    console.log('Пользователь удален!');

    await db.delete(favorites).where(eq(favorites.productId, testProduct2.id));
    await db.delete(cart).where(eq(cart.productId, testProduct2.id));
    const deletedProduct = await deleteProduct(testProduct2.id);
    console.log('Товар удален:', deletedProduct.title);


}
TestAll();