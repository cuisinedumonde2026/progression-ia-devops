<?php

namespace App\Dto;

use Symfony\Component\Validator\Constraints as Assert;

final readonly class PasswordChangeRequest
{
    public function __construct(
        #[Assert\NotBlank]
        public string $currentPassword = '',

        #[Assert\NotBlank]
        #[Assert\Length(min: 8, max: 4096)]
        public string $newPassword = '',
    ) {
    }
}
