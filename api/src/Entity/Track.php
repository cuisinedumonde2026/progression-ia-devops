<?php

namespace App\Entity;

enum Track: string
{
    case Ia = 'ia';
    case Devops = 'devops';

    public const VALUES = ['ia', 'devops'];
}
