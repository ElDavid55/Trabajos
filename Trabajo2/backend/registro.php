<?php
require "conect.php";

if ($_SERVER["REQUEST_METHOD"] === "POST") {
    $nombre = $_POST["nombre"];
    $correo = $_POST["correo"];
    $password = password_hash($_POST["password"], PASSWORD_DEFAULT);

    $sql = $conexion->prepare("INSERT INTO usuario (nombre, correo, password) VALUES (?, ?, ?)");
    $sql->bind_param("sss", $nombre, $correo, $password);

    try {
        $sql->execute();
        echo "Usuario registrado";
        // 1062 significa si es un error de duplicacion, como el correo es unique si se registra
        //con el mismo correo da error
    } catch (mysqli_sql_exception $e) {
        echo $e->getCode() === 1062 ? "Ese correo ya está registrado" : "Error al registrar";
    }
}