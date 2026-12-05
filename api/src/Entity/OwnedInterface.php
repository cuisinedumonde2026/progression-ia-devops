<?php

namespace App\Entity;

/** Donnée personnelle : seul son propriétaire peut la lire ou la modifier. */
interface OwnedInterface
{
    public function getOwner(): User;
}
